import { NextResponse } from 'next/server';
import { getDoc } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const doc = await getDoc();
    const invSheet = doc.sheetsByTitle['Investments'];
    if (!invSheet) throw new Error("Không tìm thấy tab Investments");

    const rows = await invSheet.getRows();
    let updatedCount = 0;

    for (const row of rows) {
      const symbol = row.get('Asset');
      
      // Basic check for Vietnamese Tickers (3 uppercase letters ideally, maybe 4)
      if (typeof symbol === 'string' && /^[A-Z0-9]{3,4}$/.test(symbol.trim())) {
        try {
          const ticker = symbol.trim();
          const startTime = Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000); // 30 days ago
          const endTime = Math.floor(Date.now() / 1000);
          
          const url = `https://dchart-api.vndirect.com.vn/dchart/history?resolution=D&symbol=${ticker}&from=${startTime}&to=${endTime}`;
          const res = await fetch(url, { cache: 'no-store' });
          const data = await res.json();

          if (data && data.s === 'ok' && data.c && data.c.length > 0) {
            const rawClosePrice = data.c[data.c.length - 1]; // Value in thousands, e.g. 77.7
            
            // Cổ phiếu VN thường nhân giá với 1000 để ra VND thực tế
            // Tỷ lệ bảng giá của VNDirect: 1 = 1,000 VND
            const validPrice = rawClosePrice * 1000;
            
            row.set('CurrentPrice', validPrice);
            
            // Recalculate TotalValue
            const qty = parseFloat(row.get('Quantity')) || 0;
            row.set('TotalValue', validPrice * qty);
            
            await row.save();
            updatedCount++;
          }
        } catch (fetchErr) {
          console.warn(`Lỗi khi sync mã ${symbol}:`, fetchErr);
          // Ignore and continue
        }
      }
    }

    return NextResponse.json({ success: true, updatedCount });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error";
    console.error("Lỗi đồng bộ giá:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
