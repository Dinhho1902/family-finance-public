"use client";

import { useState } from "react";
import { Edit3, Save, X, Trash2, PlusCircle, Loader2, CalendarClock, TrendingUp } from "lucide-react";

type Saving = {
  bankName: string;
  principal: number;
  interestRate: number;
  startDate: string;
  maturityDate: string;
};

export default function SavingsManager({ initialSavings }: { initialSavings: Saving[] }) {
  const [savings, setSavings] = useState<Saving[]>(initialSavings);
  const [editingBank, setEditingBank] = useState<string | null>(null);
  
  // Track new row
  const [isAddingMode, setIsAddingMode] = useState(false);

  // Edit State
  const [editForm, setEditForm] = useState<Saving>({ bankName: "", principal: 0, interestRate: 0, startDate: new Date().toISOString().split('T')[0], maturityDate: "" });
  const [loading, setLoading] = useState(false);

  // Helper calculating interest
  const calcInterest = (principal: number, rate: number, start: string, end: string) => {
    if (!start || !end) return 0;
    const s = new Date(start);
    const e = new Date(end);
    const diffDays = Math.max(0, (e.getTime() - s.getTime()) / (1000 * 3600 * 24));
    return Math.round(principal * (rate / 100) * (diffDays / 365.25));
  };

  const getAccruedInterest = (sav: Saving) => {
    const today = new Date();
    const start = new Date(sav.startDate);
    if (isNaN(start.getTime())) return 0;
    const diffDays = Math.max(0, (today.getTime() - start.getTime()) / (1000 * 3600 * 24));
    // If today is past maturity, interest stops at maturity or continues? Usually simple interest tracking
    return Math.round(sav.principal * (sav.interestRate / 100) * (diffDays / 365.25));
  };

  const totalPrincipal = savings.reduce((acc, curr) => acc + curr.principal, 0);
  const totalAccrued = savings.reduce((acc, curr) => acc + getAccruedInterest(curr), 0);
  const totalEstimatedValue = totalPrincipal + totalAccrued;

  const startEdit = (sav: Saving) => {
    setEditingBank(sav.bankName);
    setEditForm({ ...sav });
    setIsAddingMode(false);
  };

  const cancelEdit = () => {
    setEditingBank(null);
    setIsAddingMode(false);
  };

  const startAddNew = () => {
    setIsAddingMode(true);
    setEditingBank(null);
    setEditForm({ bankName: "", principal: 0, interestRate: 0, startDate: new Date().toISOString().split('T')[0], maturityDate: "" });
  };

  const handleSave = async (originalBank: string | null) => {
    if (!editForm.bankName || editForm.principal <= 0) {
      alert("Thiếu thông tin hoặc Số tiền <= 0");
      return;
    }
    setLoading(true);

    const isNew = isAddingMode;
    const actionType = isNew ? "ADD_NEW" : "UPDATE_SAVING";
    
    try {
      const res = await fetch("/api/savings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType,
          originalBank,
          bankName: editForm.bankName,
          principal: Number(editForm.principal),
          interestRate: Number(editForm.interestRate),
          startDate: editForm.startDate,
          maturityDate: editForm.maturityDate
        })
      });

      if (res.ok) {
        window.location.reload();
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch {
      alert("Lỗi kết nối");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bankName: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa dữ liệu sổ ${bankName}?`)) return;
    setLoading(true);
    try {
      const res = await fetch("/api/savings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType: "DELETE_SAVING", bankName })
      });
      if (res.ok) {
        window.location.reload();
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch {
      alert("Lỗi mạng");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Portfolio Stat Summary */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-900 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
          <div className="flex-1">
            <h2 className="text-blue-100 font-medium mb-1">Tiền gốc gửi tiết kiệm</h2>
            <div className="text-4xl font-bold tracking-tight">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalPrincipal)}
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 flex-1 w-full md:w-auto">
            <h2 className="text-blue-100 text-xs font-bold uppercase mb-1">Ước tính giá trị hiện tại (+Lãi)</h2>
            <div className="text-2xl font-black text-emerald-300">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalEstimatedValue)}
            </div>
            <p className="text-[10px] text-blue-200 mt-1 uppercase font-semibold">* Dự thu tạm tính: +{new Intl.NumberFormat('vi-VN').format(totalAccrued)} đ</p>
          </div>
        </div>
      </section>

      {/* Main Table Area */}
      <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <h3 className="font-bold text-lg text-slate-800">Chi tiết Sổ Tiết Kiệm</h3>
          <button onClick={startAddNew} className="mt-4 md:mt-0 flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors bg-indigo-50 px-4 py-2 rounded-xl">
            <PlusCircle size={18} /> Thêm Sổ mới
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 font-bold bg-slate-50/50">
                <th className="py-4 px-4 font-semibold rounded-tl-xl text-left">Tên sổ / Ngân hàng</th>
                <th className="py-4 px-4 font-semibold text-right">Tiền gốc</th>
                <th className="py-4 px-4 font-semibold text-right">Lãi suất</th>
                <th className="py-4 px-4 font-semibold text-center">Ngày gửi</th>
                <th className="py-4 px-4 font-semibold text-center">Đáo hạn</th>
                <th className="py-4 px-4 font-semibold text-right">Giá trị đáo hạn</th>
                <th className="py-4 px-4 font-semibold text-center rounded-tr-xl">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {savings.map((sav) => {
                const isEditing = editingBank === sav.bankName;

                if (isEditing) {
                  return (
                    <tr key={sav.bankName} className="border-b border-slate-100 bg-indigo-50/30">
                      <td className="py-3 px-3">
                         <input type="text" value={editForm.bankName} onChange={e => setEditForm({...editForm, bankName: e.target.value})} className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-bold min-w-[120px]" />
                      </td>
                      <td className="py-3 px-3">
                         <input type="text" value={editForm.principal ? Intl.NumberFormat('vi-VN').format(editForm.principal) : ""} onChange={e => setEditForm({...editForm, principal: Number(e.target.value.replace(/[^0-9]/g, ''))})} className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs text-right min-w-[100px]" />
                      </td>
                      <td className="py-3 px-3">
                         <input type="number" step="0.1" value={editForm.interestRate} onChange={e => setEditForm({...editForm, interestRate: Number(e.target.value)})} className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs text-right min-w-[80px]" />
                      </td>
                      <td className="py-3 px-3">
                         <input type="date" value={editForm.startDate} onChange={e => setEditForm({...editForm, startDate: e.target.value})} className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs min-w-[120px]" />
                      </td>
                      <td className="py-3 px-3">
                         <input type="date" value={editForm.maturityDate} onChange={e => setEditForm({...editForm, maturityDate: e.target.value})} className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs text-right min-w-[120px]" />
                      </td>
                      <td className="py-3 px-3 text-right italic text-slate-400 text-xs font-medium">Tự tính...</td>
                      <td className="py-3 px-3 flex justify-center gap-2">
                         <button onClick={() => handleSave(sav.bankName)} disabled={loading} className="text-emerald-600 hover:bg-emerald-100 p-1.5 rounded-lg"><Save size={18} /></button>
                         <button onClick={cancelEdit} disabled={loading} className="text-slate-500 hover:bg-slate-200 p-1.5 rounded-lg"><X size={18} /></button>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={sav.bankName} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-800">{sav.bankName}</td>
                    <td className="py-4 px-4 text-right">
                      <div className="font-bold text-slate-800 text-base">{new Intl.NumberFormat('vi-VN').format(sav.principal)}</div>
                      <div className="text-[10px] font-bold text-emerald-600">+{new Intl.NumberFormat('vi-VN').format(getAccruedInterest(sav))} đ</div>
                    </td>
                    <td className="py-4 px-4 text-right">
                       <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600">
                          <TrendingUp size={12} /> {sav.interestRate}%
                       </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                       <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg">
                         <CalendarClock size={14} className="text-slate-400" />
                         {sav.startDate ? new Date(sav.startDate).toLocaleDateString('vi-VN') : '---'}
                       </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                       <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg">
                         <CalendarClock size={14} className="text-indigo-300" />
                         {sav.maturityDate ? new Date(sav.maturityDate).toLocaleDateString('vi-VN') : '---'}
                       </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                       <div className="font-bold text-indigo-700">
                          {new Intl.NumberFormat('vi-VN').format(sav.principal + calcInterest(sav.principal, sav.interestRate, sav.startDate, sav.maturityDate))}
                       </div>
                    </td>
                    <td className="py-4 px-4">
                       <div className="flex justify-center gap-3">
                         <button onClick={() => startEdit(sav)} className="text-slate-400 hover:text-indigo-600 transition-colors p-1"><Edit3 size={16} /></button>
                         <button onClick={() => handleDelete(sav.bankName)} className="text-slate-400 hover:text-rose-600 transition-colors p-1"><Trash2 size={16} /></button>
                       </div>
                    </td>
                  </tr>
                );
              })}

              {isAddingMode && (
                 <tr className="border-b-2 border-indigo-200 bg-indigo-50/30">
                    <td className="py-3 px-3">
                       <input type="text" placeholder="Tên sổ (VD: VCB 6T)..." value={editForm.bankName} onChange={e => setEditForm({...editForm, bankName: e.target.value})} className="w-full bg-white border border-slate-300 rounded px-2 py-2 text-xs font-bold" />
                    </td>
                    <td className="py-3 px-3">
                       <input type="text" placeholder="Tiền gốc..." value={editForm.principal ? Intl.NumberFormat('vi-VN').format(editForm.principal) : ""} onChange={e => setEditForm({...editForm, principal: Number(e.target.value.replace(/[^0-9]/g, ''))})} className="w-full bg-white border border-slate-300 rounded px-2 py-2 text-xs text-right" />
                    </td>
                    <td className="py-3 px-3">
                       <input type="number" step="0.1" placeholder="Lãi %..." value={editForm.interestRate || ""} onChange={e => setEditForm({...editForm, interestRate: Number(e.target.value)})} className="w-full bg-white border border-slate-300 rounded px-2 py-2 text-xs text-right" />
                    </td>
                    <td className="py-3 px-3">
                       <input type="date" value={editForm.startDate} onChange={e => setEditForm({...editForm, startDate: e.target.value})} className="w-full bg-white border border-slate-300 rounded px-2 py-2 text-xs" />
                    </td>
                    <td className="py-3 px-3">
                       <input type="date" value={editForm.maturityDate} onChange={e => setEditForm({...editForm, maturityDate: e.target.value})} className="w-full bg-white border border-slate-300 rounded px-2 py-2 text-xs text-right" />
                    </td>
                    <td className="py-3 px-3 text-right text-xs italic text-slate-400">Tự tính...</td>
                    <td className="py-3 px-3 flex justify-center gap-2">
                       <button onClick={() => handleSave(null)} disabled={loading} className="text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 font-bold rounded-lg text-xs flex items-center gap-1 shadow-sm transition-colors">
                          {loading ? <Loader2 size={14} className="animate-spin" /> : "Lưu sổ"}
                       </button>
                       <button onClick={cancelEdit} disabled={loading} className="text-slate-500 hover:bg-slate-200 p-1.5 rounded-lg"><X size={18} /></button>
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
          {savings.length === 0 && !isAddingMode && (
             <div className="text-center py-12 text-slate-400 border-b border-slate-100 text-sm">
               Bạn chưa có khoản tiền gửi nào. Nhấn Thêm Sổ để bắt đầu theo dõi tiết kiệm.
             </div>
          )}
        </div>
      </section>
    </div>
  );
}
