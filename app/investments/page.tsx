import { getInvestmentsData } from "@/lib/google-sheets";
import InvestmentManager from "./InvestmentManager";
import SyncButton from "./SyncButton";

export const dynamic = 'force-dynamic';

export default async function InvestmentsPage() {
  const investments = await getInvestmentsData();

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8 animate-in slide-in-from-bottom-8 fade-in duration-500">
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-800 to-emerald-500">
            Danh mục Đầu tư
          </h1>
          <p className="text-slate-500 mt-2">Theo dõi tài sản tăng trưởng hàng ngày.</p>
        </div>
        <SyncButton />
      </header>
      
      <InvestmentManager initialInvestments={investments} />
    </div>
  );
}
