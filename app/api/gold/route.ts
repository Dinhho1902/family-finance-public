import { NextResponse } from 'next/server';
import { getDoc } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { actionType, originalType, type, quantity, avgPrice, currentPrice } = body;

    const doc = await getDoc();
    const sheet = doc.sheetsByTitle['Gold'];
    if (!sheet) throw new Error("Không tìm thấy tab Gold");

    const rows = await sheet.getRows();

    if (actionType === 'UPDATE_GOLD') {
      const targetRow = rows.find((r: any) => r.get('Type') === originalType);
      if (targetRow) {
        targetRow.set('Type', type);
        targetRow.set('Quantity', quantity);
        targetRow.set('AvgPrice', avgPrice);
        targetRow.set('CurrentPrice', currentPrice || targetRow.get('CurrentPrice'));
        await targetRow.save();
      } else {
        return NextResponse.json({ success: false, error: "Không tìm thấy loại vàng này" }, { status: 400 });
      }
    } else if (actionType === 'DELETE_GOLD') {
      const targetRow = rows.find((r: any) => r.get('Type') === type);
      if (targetRow) {
        await targetRow.delete();
      } else {
        return NextResponse.json({ success: false, error: "Loại vàng không tồn tại" }, { status: 400 });
      }
    } else if (actionType === 'SYNC_PRICE') {
       try {
         const priceRes = await fetch('https://www.vang.today/api/prices');
         const data = await priceRes.json();
         
         if (data.success && data.prices) {
             const pSJC = data.prices['SJL1L10']?.buy || 0; 
             const pNhan = data.prices['SJ9999']?.buy || data.prices['PQHN24NTT']?.buy || pSJC;

             for (const row of rows) {
                const type = row.get('Type');
                let rawPrice = pSJC;
                if (type.includes('Nhẫn')) rawPrice = pNhan;
                
                if (rawPrice > 0) {
                  // rawPrice is VND per TAEL (10 chi) -> divide by 10 for price per CHI
                  row.set('CurrentPrice', Math.round(rawPrice / 10)); 
                  await row.save();
                }
             }
         }
       } catch (err) {
         console.error("Lỗi sync giá vàng:", err);
       }
    } else {
      // Add new
      const existingRow = rows.find((r: any) => r.get('Type') === type);
      if (existingRow) {
        return NextResponse.json({ success: false, error: "Loại vàng này đã tồn tại" }, { status: 400 });
      }
      await sheet.addRow({
        Type: type,
        Quantity: quantity,
        AvgPrice: avgPrice,
        CurrentPrice: currentPrice || avgPrice,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error";
    console.error("Bug API Gold:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
