"use client";

import { useState, useEffect } from "react";
import { Loader2, Target, CalendarDays, CheckCircle2, Zap } from "lucide-react";

type Fund = {
  fundName: string;
  type: string;
  initialBalance: number;
  currentBalance: number;
  goalAmount: number | null;
  targetDate: string | null;
};

export default function PlanForm({ funds }: { funds: Fund[] }) {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [goal, setGoal] = useState("");
  const [expectedIncome, setIncome] = useState<number | "">("");
  const [expectedExpense, setExpense] = useState<number | "">("");
  
  // Smart Allocation States
  const [allocations, setAllocations] = useState<{fundName: string, amount: number}[]>([]);
  const surplus = (Number(expectedIncome) || 0) - (Number(expectedExpense) || 0);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Tính số tháng
  const getMonthsDiff = (dateStr: string) => {
    const target = new Date(dateStr);
    const now = new Date();
    const diff = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
    return diff > 0 ? diff : 1;
  };

  // Khởi tạo List Quỹ cần phần bổ ban đầu & Chạy thuật toán Waterfall
  useEffect(() => {
    if (!funds || funds.length === 0) return;

    const currentSurplus = (Number(expectedIncome) || 0) - (Number(expectedExpense) || 0);

    // 1. Tính nhu cầu định mức (Needs) của từng quỹ
    const fundsWithNeeds = funds.map(f => {
      let monthlyNeed = 0;
      if (f.goalAmount && f.targetDate && f.goalAmount > f.currentBalance) {
        const missing = f.goalAmount - f.currentBalance;
        monthlyNeed = Math.round(missing / getMonthsDiff(f.targetDate));
      }
      
      // Xác định thứ tự ưu tiên
      let priority = 3; // Mặc định
      if (f.type === "Dự phòng") priority = 1;
      else if (f.type === "Tiết kiệm" || f.fundName === "Tổng Tiết kiệm Tiền gửi") priority = 2;
      else if (f.fundName === "Danh mục Đầu tư") priority = 3; // Chứng khoán
      else if (f.fundName === "Vàng vật chất") priority = 4; // Vàng

      return { ...f, monthlyNeed, priority };
    });

    // 2. Phân bổ Waterfall
    let remainingSurplus = currentSurplus;
    const finalAllocations: { fundName: string, amount: number }[] = [];

    // Sắp xếp theo ưu tiên
    const sortedFunds = [...fundsWithNeeds].sort((a, b) => a.priority - b.priority);

    // Khởi tạo 0 cho tất cả
    sortedFunds.forEach(f => {
      finalAllocations.push({ fundName: f.fundName, amount: 0 });
    });

    // Chạy waterfall qua Priority 1 (Dự phòng), 2 (Tiết kiệm), 3 (Đầu tư chứng khoán - phần định mức)
    for (let p = 1; p <= 3; p++) {
       const group = sortedFunds.filter(f => f.priority === p && f.monthlyNeed > 0);
       for (const f of group) {
         if (remainingSurplus <= 0) break;
         const amountToFill = Math.min(remainingSurplus, f.monthlyNeed);
         const allocIdx = finalAllocations.findIndex(a => a.fundName === f.fundName);
         finalAllocations[allocIdx].amount = amountToFill;
         remainingSurplus -= amountToFill;
       }
    }

    // Tầng 4: Vàng (Mục tiêu 10% Net Worth)
    const goldFund = sortedFunds.find(f => f.fundName === "Vàng vật chất");
    if (goldFund && remainingSurplus > 0) {
      // Tính Net Worth hiện tại (Tổng các quỹ + Tiền dư chưa phân bổ)
      const currentNetWorth = funds.reduce((acc, f) => acc + f.currentBalance, 0) + currentSurplus;
      const targetGoldValue = currentNetWorth * 0.1;
      const goldGap = Math.max(0, targetGoldValue - goldFund.currentBalance);
      
      const amountToGold = Math.min(remainingSurplus, Math.round(goldGap));
      const goldIdx = finalAllocations.findIndex(a => a.fundName === "Vàng vật chất");
      if (goldIdx !== -1) {
        finalAllocations[goldIdx].amount = amountToGold;
        remainingSurplus -= amountToGold;
      }
    }

    // Tầng cuối cùng: Tiền dư (Surplus) còn lại đẩy hết vào Đầu tư chứng khoán
    const investmentIdx = finalAllocations.findIndex(a => a.fundName === "Danh mục Đầu tư");
    if (investmentIdx !== -1 && remainingSurplus > 0) {
      finalAllocations[investmentIdx].amount += remainingSurplus;
      remainingSurplus = 0;
    }

    setAllocations(finalAllocations.filter(a => a.amount > 0 || a.fundName === "Danh mục Đầu tư" || a.fundName === "Vàng vật chất"));
  }, [funds, expectedIncome, expectedExpense]);

  const updateAllocation = (fundName: string, val: number) => {
    setAllocations(prev => prev.map(a => a.fundName === fundName ? { ...a, amount: val } : a));
  };

  const totalAllocated = allocations.reduce((acc, curr) => acc + curr.amount, 0);

  const handleSubmit = async (e: React.FormEvent, executeSaveAndAllocate: boolean = false) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          month, 
          goal, 
          expectedIncome: Number(expectedIncome), 
          expectedExpense: Number(expectedExpense),
          allocations: executeSaveAndAllocate ? allocations : []
        })
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 5000);
        if (executeSaveAndAllocate) {
           window.location.reload(); // Refresh funds data
        }
      } else {
        alert("Có lỗi xảy ra khi lưu kế hoạch!");
      }
    } catch {
      alert("Mất kết nối tới máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative animate-in fade-in duration-300">
      {success && (
        <div className="absolute -top-4 right-0 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl flex items-center gap-2 font-medium animate-in slide-in-from-top-2 z-10 text-sm border border-emerald-100">
          <CheckCircle2 size={16} /> Đã thực thi thành công
        </div>
      )}

      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100/50">
        <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl">
          <Target size={24} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Cỗ máy Phân bổ Ngân sách</h2>
          <p className="text-xs text-slate-500 mt-0.5">Tự động hóa luồng lưu chuyển dòng tiền đầu kỳ.</p>
        </div>
      </div>

      <form className="space-y-5">
          {/* Base Plan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 flex items-center gap-2"><CalendarDays size={14} /> Kỳ Kế Hoạch</label>
              <input type="month" required value={month} onChange={e => setMonth(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Mục tiêu trọng tâm</label>
              <input type="text" required value={goal} onChange={e => setGoal(e.target.value)} placeholder="Tên mục tiêu..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-indigo-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">1. Lương / Thu nhập dự kiến</label>
              <input type="text" required value={expectedIncome ? new Intl.NumberFormat('vi-VN').format(Number(expectedIncome)) : ""} onChange={e => { const val = e.target.value.replace(/[^0-9]/g, ''); setIncome(val ? Number(val) : "")}} className="w-full bg-white border-2 border-emerald-100 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-emerald-500 text-emerald-600" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">2. Chi tiêu sinh hoạt cứng</label>
              <input type="text" required value={expectedExpense ? new Intl.NumberFormat('vi-VN').format(Number(expectedExpense)) : ""} onChange={e => { const val = e.target.value.replace(/[^0-9]/g, ''); setExpense(val ? Number(val) : "")}} className="w-full bg-white border-2 border-rose-100 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-rose-500 text-rose-600" placeholder="0" />
            </div>
          </div>

          <div className="py-4 border-b border-t border-slate-100 border-dashed my-4 flex justify-between items-center bg-slate-50 px-4 rounded-2xl">
            <span className="font-bold text-slate-600">Tiền Dư Phân Bổ = <span className="font-medium text-xs text-slate-400">(Thu nhập - Sinh hoạt)</span></span>
            <span className="text-2xl font-black text-indigo-700">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(surplus)}
            </span>
          </div>

          {/* Smart Allocation Area */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><Zap className="text-amber-500" size={16}/> Cấu hình Nạp tự động vào các Quỹ</h3>
            {allocations.length === 0 ? (
               <p className="text-xs text-slate-400">Không có quỹ nào đang trong lộ trình nạp tiết kiệm.</p>
            ) : (
               <div className="space-y-3">
                 {allocations.map((alloc) => (
                    <div key={alloc.fundName} className="flex flex-col md:flex-row md:items-center justify-between gap-2 p-3 bg-white border border-slate-200 rounded-xl">
                      <span className="font-medium text-slate-700 text-sm whitespace-nowrap">{alloc.fundName}</span>
                      <div className="flex items-center gap-2">
                         <input 
                           type="text" 
                           value={alloc.amount ? new Intl.NumberFormat('vi-VN').format(alloc.amount) : ""}
                           onChange={e => updateAllocation(alloc.fundName, Number(e.target.value.replace(/[^0-9]/g, '')))}
                           className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-sm text-right font-bold text-indigo-700 focus:outline-none focus:border-indigo-500 w-32 md:w-40"
                         /> 
                         <span className="text-xs font-semibold text-slate-400">VNĐ</span>
                      </div>
                    </div>
                 ))}
               </div>
            )}
            
            <div className={`mt-4 text-xs font-bold text-right ${totalAllocated > surplus ? 'text-rose-500' : 'text-emerald-600'}`}>
               Đang phân bổ: {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAllocated)} / {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(surplus)}
               {totalAllocated > surplus && <p className="mt-1 text-[10px] font-normal">Cảnh báo: Bạn đang nạp vào các quỹ nhiều hơn số Tiền Dư có sẵn!</p>}
            </div>
          </div>

          <div className="flex gap-4 mt-8 pt-4">
            <button 
              type="button" 
              disabled={loading}
              onClick={(e) => handleSubmit(e, false)}
              className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3.5 px-4 rounded-xl transition-all text-xs text-center"
            >
              Lưu nháp Kế hoạch
            </button>
            <button 
              type="button" 
              disabled={loading}
              onClick={(e) => handleSubmit(e, true)}
              className="w-2/3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center text-sm gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <><Zap size={16}/> Lưu & Nạp Phân bổ Tự động</>}
            </button>
          </div>
        </form>
    </div>
  );
}
