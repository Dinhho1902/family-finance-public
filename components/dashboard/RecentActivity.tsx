import { Transaction } from "@/lib/google-sheets";
import { ArrowLeftRight, TrendingDown, TrendingUp } from "lucide-react";

export default function RecentActivity({ transactions }: { transactions: Transaction[] }) {
  if (transactions.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-6">Giao dịch gần đây</h3>
      <div className="space-y-4">
        {transactions.map((t, idx) => (
          <div key={idx} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100">
            <div className="flex items-center gap-4">
              <div className={`p-2.5 rounded-xl ${
                t.type.includes('Phân bổ') ? 'bg-indigo-50 text-indigo-600' :
                t.type.includes('Thu nhập') ? 'bg-emerald-50 text-emerald-600' :
                'bg-slate-50 text-slate-600'
              }`}>
                {t.type.includes('Phân bổ') ? <ArrowLeftRight size={20} /> : 
                 t.type.includes('Thu nhập') ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
              </div>
              <div>
                <p className="font-bold text-slate-800 text-sm">{t.note || t.type}</p>
                <p className="text-xs text-slate-400">{t.date}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-bold ${t.amount >= 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                {t.amount >= 0 ? '+' : ''}{new Intl.NumberFormat('vi-VN').format(t.amount)} đ
              </p>
              <p className="text-[10px] text-slate-400 uppercase font-medium">{t.destinationFund || t.sourceFund}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
