import { NextResponse } from 'next/server';
import { getDoc } from '@/lib/google-sheets';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { asset, quantity, avgPrice, currentPrice, actionType } = body;

    const doc = await getDoc();
    const invSheet = doc.sheetsByTitle['Investments'];
    if (!invSheet) throw new Error("Không tìm thấy tab Investments");

    const rows = await invSheet.getRows();
    const existingRow = rows.find((r: any) => r.get('Asset') === asset);

    if (actionType === 'UPDATE_PRICE') {
      if (existingRow) {
        existingRow.set('CurrentPrice', currentPrice);
        await existingRow.save();
      } else {
        return NextResponse.json({ success: false, error: "Tài sản này chưa tồn tại" }, { status: 400 });
      }
    } else if (actionType === 'UPDATE_ASSET') {
      // payload expects: { originalAsset, asset, quantity, avgPrice, currentPrice }
      const { originalAsset } = body;
      const targetRow = rows.find((r: any) => r.get('Asset') === originalAsset);
      if (targetRow) {
        targetRow.set('Asset', asset);
        targetRow.set('Quantity', quantity);
        targetRow.set('AvgPrice', avgPrice);
        targetRow.set('CurrentPrice', currentPrice);
        await targetRow.save();
      } else {
        return NextResponse.json({ success: false, error: "Không tìm thấy tài sản để sửa" }, { status: 400 });
      }
    } else if (actionType === 'DELETE_ASSET') {
      if (existingRow) {
        await existingRow.delete();
      } else {
        return NextResponse.json({ success: false, error: "Tài sản này không tồn tại" }, { status: 400 });
      }
    } else {
      // Add new
      if (existingRow) {
        return NextResponse.json({ success: false, error: "Tài sản này đã tồn tại" }, { status: 400 });
      }
      await invSheet.addRow([
        asset,
        quantity,
        avgPrice,
        currentPrice || avgPrice,
      ]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error";
    console.error("Bug ở api investments:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
