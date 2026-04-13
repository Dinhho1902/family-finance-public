import { NextResponse } from 'next/server';
import { getDoc } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, type, sourceFund, destinationFund, note, date } = body;

    if (!amount || !type || amount <= 0) {
      return NextResponse.json({ success: false, error: "Dữ liệu không hợp lệ" }, { status: 400 });
    }

    const doc = await getDoc();

    // 1. Thêm dòng giao dịch mới
    const transSheet = doc.sheetsByTitle['Transactions'];
    if (!transSheet) throw new Error("Không tìm thấy tab Transactions. Xin hãy chạy lại Setup.");
    
    await transSheet.addRow([
      date,
      type,
      sourceFund || '',
      destinationFund || '',
      amount,
      note || '',
      new Date().toISOString()
    ]);

    // 2. Cập nhật số dư trong tab Funds (tạm thời ghi đè vào InitialBalance để làm số dư hiện tại)
    const fundsSheet = doc.sheetsByTitle['Funds'];
    if (fundsSheet) {
      const adjustBalance = async (fundName: string, delta: number) => {
        if (!fundName) return;
        const fundRows = await fundsSheet.getRows();
        
        const row = fundRows.find((r: any) => r.get('FundName') === fundName);
        if (row) {
          const current = parseFloat(row.get('InitialBalance')) || 0;
          row.set('InitialBalance', current + delta);
          await row.save();
        }
      };

      if (type === 'Thu nhập') {
        await adjustBalance(destinationFund, Number(amount));
      } else if (type === 'Chi tiêu') {
        await adjustBalance(sourceFund, -Number(amount));
      } else if (type === 'Chuyển quỹ') {
        await adjustBalance(sourceFund, -Number(amount));
        await adjustBalance(destinationFund, Number(amount));
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error";
    console.error("Lỗi khi thêm giao dịch:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
