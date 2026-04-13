type GoalFund = {
  name: string;
  current: number;
  goal: number;
};

export default function GoalProgress({ goals }: { goals: GoalFund[] }) {
  if (goals.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800 mb-6">Tiến độ Mục tiêu</h3>
      <div className="space-y-6">
        {goals.map((g, idx) => {
          const percent = Math.min(100, Math.round((g.current / g.goal) * 100));
          return (
            <div key={idx} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-bold text-slate-700">{g.name}</span>
                <span className="text-slate-500">{percent}%</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full transition-all duration-1000"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>{new Intl.NumberFormat('vi-VN').format(g.current)} đ</span>
                <span>Mục tiêu: {new Intl.NumberFormat('vi-VN').format(g.goal)} đ</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
