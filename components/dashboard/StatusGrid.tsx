import { Wallet, TrendingUp, PiggyBank, ArrowUpRight } from "lucide-react";

type StatProps = {
  title: string;
  value: number;
  icon: React.ReactNode;
  colorClass: string;
  trend?: string;
}

function StatCard({ title, value, icon, colorClass, trend }: StatProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorClass.replace('text-', 'bg-').replace('600', '50')} transition-transform group-hover:scale-110`}>
          {icon}
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-1 rounded-full">
            <ArrowUpRight size={14} /> {trend}
          </div>
        )}
      </div>
      <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
      <p className="text-2xl font-bold text-slate-800 mt-1">
        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)}
      </p>
    </div>
  )
}

export default function StatusGrid({ netWorth, cash, accruedInterest }: { netWorth: number, cash: number, accruedInterest: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard 
        title="Tổng Tài Sản (Net Worth)" 
        value={netWorth} 
        icon={<Wallet className="text-indigo-600" />} 
        colorClass="text-indigo-600" 
      />
      <StatCard 
        title="Tiền mặt khả dụng" 
        value={cash} 
        icon={<TrendingUp className="text-emerald-600" />} 
        colorClass="text-emerald-600" 
      />
      <StatCard 
        title="Lãi dự thu (Tiết kiệm)" 
        value={accruedInterest} 
        icon={<PiggyBank className="text-amber-600" />} 
        colorClass="text-amber-600" 
        trend="Đang sinh lời"
      />
    </div>
  )
}
