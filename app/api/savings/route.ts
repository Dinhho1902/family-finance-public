import { NextResponse } from 'next/server';
import { getDoc } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { actionType, originalBank, bankName, principal, interestRate, startDate, maturityDate } = body;

    const doc = await getDoc();
    const sheet = doc.sheetsByTitle['Savings'];
    if (!sheet) throw new Error("Không tìm thấy tab Savings");

    const rows = await sheet.getRows();
    const existingRow = rows.find((r: any) => r.get('BankName') === bankName);

    if (actionType === 'UPDATE_SAVING') {
      const targetRow = rows.find((r: any) => r.get('BankName') === originalBank);
      if (targetRow) {
        targetRow.set('BankName', bankName);
        targetRow.set('Principal', principal);
        targetRow.set('InterestRate', interestRate);
        targetRow.set('StartDate', startDate);
        targetRow.set('MaturityDate', maturityDate);
        await targetRow.save();
      } else {
        return NextResponse.json({ success: false, error: "Không tìm thấy sổ tiết kiệm" }, { status: 400 });
      }
    } else if (actionType === 'DELETE_SAVING') {
      const targetRow = rows.find((r: any) => r.get('BankName') === bankName);
      if (targetRow) {
        await targetRow.delete();
      } else {
        return NextResponse.json({ success: false, error: "Sổ tiết kiệm không tồn tại" }, { status: 400 });
      }
    } else {
      // Add new
      if (existingRow) {
        return NextResponse.json({ success: false, error: "Sổ tiết kiệm/Ngân hàng này đã tồn tại, vui lòng gộp chung hoặc đặt tên khác (VD: VCB Sổ 2)" }, { status: 400 });
      }
      await sheet.addRow({
        BankName: bankName,
        Principal: principal,
        InterestRate: interestRate,
        StartDate: startDate,
        MaturityDate: maturityDate,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error";
    console.error("Bug API savings:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
