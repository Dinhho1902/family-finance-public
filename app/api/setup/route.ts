import { NextResponse } from 'next/server';
import { getDoc } from '@/lib/google-sheets';

export async function POST() {
  try {
    const doc = await getDoc();
    
    // Define required sheets and their headers
    const requiredSheets = [
      {
        title: 'Transactions',
        headers: ['Date', 'Type', 'SourceFund', 'DestinationFund', 'Amount', 'Note', 'CreatedAt']
      },
      {
        title: 'Funds',
        headers: ['FundName', 'Type', 'InitialBalance']
      },
      {
        title: 'Monthly_Plans',
        headers: ['Month', 'Goal', 'ExpectedIncome', 'ExpectedExpense', 'Status']
      },
      {
        title: 'Investments',
        headers: ['Asset', 'Quantity', 'AvgPrice', 'CurrentPrice']
      },
      {
        title: 'Savings',
        headers: ['BankName', 'Principal', 'InterestRate', 'StartDate', 'MaturityDate']
      },
      {
        title: 'History',
        headers: ['Date', 'TotalValue', 'InvestmentsValue', 'SavingsValue', 'CashValue']
      },
      {
        title: 'Gold',
        headers: ['Type', 'Quantity', 'AvgPrice', 'CurrentPrice']
      }
    ];

    let createdCount = 0;

    for (const sheetDef of requiredSheets) {
      let sheet = doc.sheetsByTitle[sheetDef.title];
      if (!sheet) {
        await doc.addSheet({ headerValues: sheetDef.headers, title: sheetDef.title });
        createdCount++;
      } else {
        // Nếu sheet đã tồn tại, kiểm tra xem có thiếu header nào không
        await sheet.loadHeaderRow();
        const currentHeaders = sheet.headerValues;
        const missingHeaders = sheetDef.headers.filter(h => !currentHeaders.includes(h));
        
        if (missingHeaders.length > 0) {
          await sheet.setHeaderRow([...currentHeaders, ...missingHeaders]);
          console.log(`Added missing headers to ${sheetDef.title}: ${missingHeaders.join(', ')}`);
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Đã khởi tạo thành công kết nối. Tạo mới ${createdCount} bảng.` 
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error";
    console.error("Setup Error:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
