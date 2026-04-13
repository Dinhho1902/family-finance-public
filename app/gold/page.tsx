import { getGoldData } from "@/lib/google-sheets";
import GoldManager from "./GoldManager";

export const dynamic = 'force-dynamic';

export default async function GoldPage() {
  const gold = await getGoldData();

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-10">
      <header className="mb-10">
        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Quản lý Vàng Vật Chất</h1>
        <p className="text-slate-500 mt-1">Sổ tay theo dõi tích lũy vàng nhẫn, vàng miếng và trang sức.</p>
      </header>

      <GoldManager initialGold={gold} />
    </main>
  );
}
