import { getSavingsData } from "@/lib/google-sheets";
import SavingsManager from "./SavingsManager";

export const dynamic = 'force-dynamic';

export default async function SavingsPage() {
  const savings = await getSavingsData();

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8 animate-in slide-in-from-bottom-8 fade-in duration-500">
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-800 to-blue-500">
            Sổ Tiết Kiệm
          </h1>
          <p className="text-slate-500 mt-2">Quản lý dòng tiền gửi tích lũy và lãi suất.</p>
        </div>
      </header>
      
      <SavingsManager initialSavings={savings} />
    </div>
  );
}
