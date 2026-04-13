import { NextResponse } from 'next/server';
import { getDoc } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { month, goal, expectedIncome, expectedExpense, allocations } = body;

    const doc = await getDoc();

    // 1. Lưu cấu trúc Kế hoạch
    const planSheet = doc.sheetsByTitle['Monthly_Plans'];
    if (!planSheet) throw new Error("Không tìm thấy tab Monthly_Plans");

    const rows = await planSheet.getRows();
    const existing = rows.find((r: any) => r.get('Month') === month);

    if (existing) {
      existing.set('Goal', goal);
      existing.set('ExpectedIncome', expectedIncome);
      existing.set('ExpectedExpense', expectedExpense);
      await existing.save();
    } else {
      await planSheet.addRow([
        month,
        goal,
        expectedIncome,
        expectedExpense,
        "Đang thực hiện"
      ]);
    }

    // 2. Chạy Auto-Allocation (sinh Transaction Tự động)
    if (allocations && Array.isArray(allocations) && allocations.length > 0) {
      const transSheet = doc.sheetsByTitle['Transactions'];
      const fundsSheet = doc.sheetsByTitle['Funds'];
      
      const fundRows = fundsSheet ? await fundsSheet.getRows() : [];

      for (const alloc of allocations) {
        if (!alloc.amount || alloc.amount <= 0) continue;
        
        // 2.1 Add Transaction
        await transSheet.addRow([
          new Date().toISOString().split("T")[0],
          'Thu nhập',
          '',
          alloc.fundName,
          alloc.amount,
          `Tự động phân bổ Kế hoạch ${month}`,
          new Date().toISOString()
        ]);

        // 2.2 Re-balance fund
        if (alloc.fundName === 'Danh mục Đầu tư') {
          const investSheet = doc.sheetsByTitle['Investments'];
          if (investSheet) {
            const investRows = await investSheet.getRows();
            const cashRow = investRows.find((r: any) => r.get('Asset') === 'Tiền chưa giải ngân');
            if (cashRow) {
              const currentQty = parseFloat(cashRow.get('Quantity')) || 0;
              cashRow.set('Quantity', currentQty + alloc.amount);
              await cashRow.save();
            } else {
              await investSheet.addRow({ Asset: 'Tiền chưa giải ngân', Quantity: alloc.amount, AvgPrice: 1, CurrentPrice: 1 });
            }
          }
        } else if (alloc.fundName === 'Vàng vật chất') {
          const goldSheet = doc.sheetsByTitle['Gold'];
          if (goldSheet) {
            const goldRows = await goldSheet.getRows();
            const goldCashRow = goldRows.find((r: any) => r.get('Type') === 'Tiền mặt chưa mua vàng');
            if (goldCashRow) {
              const currentQty = parseFloat(goldCashRow.get('Quantity')) || 0;
              goldCashRow.set('Quantity', currentQty + alloc.amount);
              await goldCashRow.save();
            } else {
              await goldSheet.addRow({ Type: 'Tiền mặt chưa mua vàng', Quantity: alloc.amount, AvgPrice: 1, CurrentPrice: 1 });
            }
          }
        } else {
          const tRow = fundRows.find((r: any) => r.get('FundName') === alloc.fundName);
          if (tRow) {
            const current = parseFloat(tRow.get('InitialBalance')) || 0;
            tRow.set('InitialBalance', current + alloc.amount);
            await tRow.save();
          }
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
