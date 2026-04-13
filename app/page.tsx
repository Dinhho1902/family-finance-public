import { getFundsData, getInvestmentsData, getSavingsData, getTransactionsData, recordNetWorthSnapshot, getGoldData, Saving, Investment, Fund, Gold } from "@/lib/google-sheets";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import StatusGrid from "@/components/dashboard/StatusGrid";
import AllocationChart from "@/components/dashboard/AllocationChart";
import GoalProgress from "@/components/dashboard/GoalProgress";
import RecentActivity from "@/components/dashboard/RecentActivity";

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const [funds, investments, savings, transactions, gold] = await Promise.all([
    getFundsData(),
    getInvestmentsData(),
    getSavingsData(),
    getTransactionsData(5),
    getGoldData()
  ]);

  // Logic tính toán lãi dồn tích tổng hợp
  const today = new Date();
  const totalAccruedInterest = savings.reduce((acc: number, sav: Saving) => {
    const start = new Date(sav.startDate);
    if (isNaN(start.getTime())) return acc;
    const diffDays = Math.max(0, (today.getTime() - start.getTime()) / (1000 * 3600 * 24));
    return acc + Math.round(sav.principal * (sav.interestRate / 100) * (diffDays / 365.25));
  }, 0);

  const totalInvestValue = investments.reduce((acc: number, curr: Investment) => acc + (curr.quantity * curr.currentPrice), 0);
  const totalSavingsPrincipal = savings.reduce((acc: number, curr: Saving) => acc + curr.principal, 0);
  const totalGoldValue = gold.reduce((acc: number, curr: Gold) => acc + (curr.quantity * curr.currentPrice), 0);
  
  // Tổng tài sản = Tổng balance các quỹ (đã bao gồm Virtual Investment/Savings/Gold Principal) + Lãi dự thu
  const totalFundsBalance = funds.reduce((acc: number, curr: Fund) => acc + curr.currentBalance, 0);
  const netWorth = totalFundsBalance + totalAccruedInterest;

  // Tiền mặt khả dụng = Tổng quỹ - (Đầu tư + Tiết kiệm + Vàng)
  const availableCash = Math.max(0, totalFundsBalance - totalInvestValue - totalSavingsPrincipal - totalGoldValue);

  // Ghi lại Snapshot lịch sử
  await recordNetWorthSnapshot(netWorth, totalInvestValue, totalSavingsPrincipal, totalGoldValue, availableCash);

  // Dữ liệu cho biểu đồ phân bổ
  const chartData = [
    { name: 'Đầu tư', value: totalInvestValue, color: '#10b981' },
    { name: 'Tiết kiệm', value: totalSavingsPrincipal, color: '#6366f1' },
    { name: 'Vàng', value: totalGoldValue, color: '#f59e0b' },
    { name: 'Tiền mặt', value: availableCash, color: '#94a3b8' }
  ].filter(d => d.value > 0);

  // Dữ liệu mục tiêu
  const goals = funds
    .filter((f: Fund) => !!f.goalAmount && (f.goalAmount > 0))
    .map((f: Fund) => ({
      name: f.fundName,
      current: f.currentBalance,
      goal: f.goalAmount!
    }));

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-10 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500 tracking-tight">
            Dashboard Tài Chính
          </h1>
          <p className="text-slate-500 font-medium mt-1">Chào mừng trở lại, đây là bức tranh tài sản của bạn.</p>
        </div>
        <Link 
          href="/transactions/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold shadow-xl shadow-indigo-200 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-2 group"
        >
          <PlusCircle size={20} className="group-hover:rotate-90 transition-transform duration-300" /> 
          Thêm Giao dịch
        </Link>
      </header>

      {/* 3 Key Stats */}
      <StatusGrid 
        netWorth={netWorth} 
        cash={availableCash} 
        accruedInterest={totalAccruedInterest} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Section */}
        <section className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-indigo-500 to-amber-400"></div>
          <h3 className="text-xl font-bold text-slate-800 mb-2 self-start">Phân bổ Tài sản</h3>
          <p className="text-sm text-slate-400 mb-6 self-start">Tỷ trọng các lớp tài sản trong danh mục của bạn</p>
          <AllocationChart data={chartData} />
        </section>

        {/* Action / Mini Info */}
        <section className="space-y-8">
           <GoalProgress goals={goals} />
           
           <div className="bg-gradient-to-br from-indigo-600 to-blue-800 rounded-3xl p-8 text-white shadow-xl">
              <h4 className="font-bold text-lg mb-2">Lời khuyên hôm nay</h4>
              <p className="text-indigo-100 text-sm leading-relaxed opacity-90">
                {netWorth > 100000000 ? "Tài sản của bạn đang tăng trưởng rất tốt. Hãy cân nhắc tái phân bổ lợi nhuận từ đầu tư vào quỹ dự phòng nếu cần." : 
                 "Hãy duy trì kỷ luật phân bổ ngân sách hàng tháng để sớm đạt được các mục tiêu tài chính."}
              </p>
           </div>
        </section>
      </div>

      {/* Bottom Section: Transactions */}
      <RecentActivity transactions={transactions} />
    </div>
  );
}
