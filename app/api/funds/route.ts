import { NextResponse } from 'next/server';
import { getDoc } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fundName, type, initialBalance, goalAmount, targetDate, isUpdate } = body;

    const doc = await getDoc();
    const sheet = doc.sheetsByTitle['Funds'];
    
    if (!sheet) {
      return NextResponse.json({ success: false, error: "Chưa setup tab Funds" }, { status: 400 });
    }

    // Auto append headers if not exist
    await sheet.loadHeaderRow();
    const headers = sheet.headerValues;
    let needsResize = false;
    let newHeaders = [...headers];
    
    if (!headers.includes('GoalAmount')) { newHeaders.push('GoalAmount'); needsResize = true; }
    if (!headers.includes('TargetDate')) { newHeaders.push('TargetDate'); needsResize = true; }
    
    if (needsResize) {
      // Resize headers (A cheat way to add columns to Google Sheets dynamically)
      await sheet.setHeaderRow(newHeaders);
    }

    const rows = await sheet.getRows();
    const existing = rows.find((r: any) => r.get('FundName') === fundName);

    if (isUpdate && existing) {
      existing.set('Type', type);
      existing.set('InitialBalance', initialBalance);
      existing.set('GoalAmount', goalAmount || '');
      existing.set('TargetDate', targetDate || '');
      await existing.save();
    } else if (!existing) {
      // Create new
      await sheet.addRow({
        FundName: fundName,
        Type: type,
        InitialBalance: initialBalance,
        GoalAmount: goalAmount || '',
        TargetDate: targetDate || '',
      });
    } else {
      return NextResponse.json({ success: false, error: "Tên Quỹ đã tồn tại!" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error";
    console.error(error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
