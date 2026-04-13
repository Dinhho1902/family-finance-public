"use client";

import { useState } from "react";
import { TrendingUp, TrendingDown, Edit3, Save, X, Trash2, PlusCircle, Loader2 } from "lucide-react";

type Investment = {
  asset: string;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
};

export default function InvestmentManager({ initialInvestments }: { initialInvestments: Investment[] }) {
  const [investments, setInvestments] = useState<Investment[]>(initialInvestments);
  const [editingAsset, setEditingAsset] = useState<string | null>(null);
  
  // Track new row
  const [isAddingMode, setIsAddingMode] = useState(false);

  // Edit State
  const [editForm, setEditForm] = useState<Investment>({ asset: "", quantity: 0, avgPrice: 0, currentPrice: 0 });
  const [loading, setLoading] = useState(false);

  const totalCost = Math.round(investments.reduce((acc, curr) => acc + (curr.quantity * curr.avgPrice), 0));
  const totalValue = Math.round(investments.reduce((acc, curr) => acc + (curr.quantity * curr.currentPrice), 0));
  const totalProfit = totalValue - totalCost;
  const profitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  const startEdit = (inv: Investment) => {
    setEditingAsset(inv.asset);
    setEditForm({ ...inv });
    setIsAddingMode(false);
  };

  const cancelEdit = () => {
    setEditingAsset(null);
    setIsAddingMode(false);
  };

  const startAddNew = () => {
    setIsAddingMode(true);
    setEditingAsset(null);
    setEditForm({ asset: "", quantity: 0, avgPrice: 0, currentPrice: 0 });
  };

  const handleSave = async (originalAsset: string | null) => {
    if (!editForm.asset || editForm.quantity <= 0) {
      alert("Thiếu thông tin hoặc Số lượng <= 0");
      return;
    }
    setLoading(true);

    const isNew = isAddingMode;
    const actionType = isNew ? "ADD_NEW" : "UPDATE_ASSET";
    
    try {
      const res = await fetch("/api/investments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType,
          originalAsset,
          asset: editForm.asset,
          quantity: Number(editForm.quantity),
          avgPrice: Number(editForm.avgPrice),
          currentPrice: Number(editForm.currentPrice || editForm.avgPrice)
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

  const handleDelete = async (asset: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa mã ${asset}?`)) return;
    setLoading(true);
    try {
      const res = await fetch("/api/investments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType: "DELETE_ASSET", asset })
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
      {/* Portfollio Stat Summary */}
      <section className="bg-gradient-to-br from-emerald-600 to-teal-900 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
        <h2 className="text-emerald-100 font-medium mb-1">Tổng quy mô Danh mục</h2>
        <div className="text-4xl font-bold tracking-tight mb-4">
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalValue)}
        </div>
        <div className="flex items-center gap-4 border-t border-emerald-500/30 pt-4">
          <div>
            <span className="text-emerald-200 text-xs uppercase font-semibold">Tóm tắt L/L</span>
            <div className={`flex items-center mt-1 text-lg font-bold ${totalProfit >= 0 ? "text-emerald-300" : "text-rose-400"}`}>
              {totalProfit >= 0 ? "+" : ""}
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalProfit)}
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 ${totalProfit >= 0 ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}`}>
            {totalProfit >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />} 
            {totalProfit >= 0 ? "+" : ""}{profitPercent.toFixed(2)}%
          </div>
        </div>
      </section>

      {/* Main Table Area */}
      <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 relative">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-lg text-slate-800">Chi tiết Bảng Đầu Tư</h3>
          <button onClick={startAddNew} className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors bg-indigo-50 px-4 py-2 rounded-xl">
            <PlusCircle size={18} /> Thêm mã CP
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 font-bold bg-slate-50/50">
                <th className="py-4 px-4 font-semibold rounded-tl-xl">Mã / Tên</th>
                <th className="py-4 px-4 font-semibold text-right">Lượng</th>
                <th className="py-4 px-4 font-semibold text-right">Giá vốn</th>
                <th className="py-4 px-4 font-semibold text-right">Giá HT</th>
                <th className="py-4 px-4 font-semibold text-right">Giá trị TT</th>
                <th className="py-4 px-4 font-semibold text-right">Lãi/Lỗ %</th>
                <th className="py-4 px-4 font-semibold text-center rounded-tr-xl">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-sm">
                {investments.map((inv) => {
                  const val = Math.round(inv.quantity * inv.currentPrice);
                  const pf = Math.round(val - (inv.quantity * inv.avgPrice));
                  const isUp = pf >= 0;
                  const pct = (inv.avgPrice > 0) ? (pf / (inv.quantity * inv.avgPrice) * 100) : 0;
                  const isEditing = editingAsset === inv.asset;

                if (isEditing) {
                  return (
                    <tr key={inv.asset} className="border-b border-slate-100 bg-indigo-50/30">
                      <td className="py-3 px-3">
                         <input type="text" value={editForm.asset} onChange={e => setEditForm({...editForm, asset: e.target.value.toUpperCase()})} className="w-24 bg-white border border-slate-300 rounded px-2 py-1 text-xs font-bold" />
                      </td>
                      <td className="py-3 px-3">
                         <input type="number" value={editForm.quantity} onChange={e => setEditForm({...editForm, quantity: Number(e.target.value)})} className="w-20 bg-white border border-slate-300 rounded px-2 py-1 text-xs text-right" />
                      </td>
                      <td className="py-3 px-3">
                         <input type="text" value={editForm.avgPrice ? Intl.NumberFormat('vi-VN').format(editForm.avgPrice) : ""} onChange={e => setEditForm({...editForm, avgPrice: Number(e.target.value.replace(/[^0-9]/g, ''))})} className="w-24 bg-white border border-slate-300 rounded px-2 py-1 text-xs text-right" />
                      </td>
                      <td className="py-3 px-3">
                         <input type="text" value={editForm.currentPrice ? Intl.NumberFormat('vi-VN').format(editForm.currentPrice) : ""} onChange={e => setEditForm({...editForm, currentPrice: Number(e.target.value.replace(/[^0-9]/g, ''))})} className="w-24 bg-white border border-slate-300 rounded px-2 py-1 text-xs text-right text-indigo-700 font-bold" />
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-slate-400">Tự tính...</td>
                      <td className="py-3 px-3 text-right font-medium text-slate-400">Tự tính...</td>
                      <td className="py-3 px-3 flex justify-center gap-2">
                         <button onClick={() => handleSave(inv.asset)} disabled={loading} className="text-emerald-600 hover:bg-emerald-100 p-1.5 rounded-lg"><Save size={16} /></button>
                         <button onClick={cancelEdit} disabled={loading} className="text-slate-500 hover:bg-slate-200 p-1.5 rounded-lg"><X size={16} /></button>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={inv.asset} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-800">{inv.asset}</td>
                    <td className="py-4 px-4 text-right font-medium text-slate-600">{new Intl.NumberFormat('en-US').format(inv.quantity)}</td>
                    <td className="py-4 px-4 text-right font-medium text-slate-600">{new Intl.NumberFormat('vi-VN').format(inv.avgPrice)}</td>
                    <td className="py-4 px-4 text-right font-bold text-slate-800">{new Intl.NumberFormat('vi-VN').format(inv.currentPrice)}</td>
                    <td className="py-4 px-4 text-right font-bold text-slate-800">{new Intl.NumberFormat('vi-VN').format(val)}</td>
                    <td className="py-4 px-4 text-right">
                       <div className={`text-sm font-bold flex flex-col items-end ${isUp ? 'text-emerald-600' : 'text-rose-500'}`}>
                          <span className="flex items-center gap-1">{isUp ? <TrendingUp size={14}/> : <TrendingDown size={14}/>} {isUp ? "+" : ""}{pct.toFixed(2)}%</span>
                          <span className="text-[10px] font-medium opacity-80">{isUp ? "+" : ""}{new Intl.NumberFormat('vi-VN').format(pf)} đ</span>
                       </div>
                    </td>
                    <td className="py-4 px-4">
                       <div className="flex justify-center gap-3">
                         <button onClick={() => startEdit(inv)} className="text-slate-400 hover:text-indigo-600 transition-colors"><Edit3 size={16} /></button>
                         <button onClick={() => handleDelete(inv.asset)} className="text-slate-400 hover:text-rose-600 transition-colors"><Trash2 size={16} /></button>
                       </div>
                    </td>
                  </tr>
                );
              })}

              {isAddingMode && (
                 <tr className="border-b-2 border-indigo-200 bg-indigo-50/30">
                    <td className="py-4 px-4">
                       <input type="text" placeholder="Tên mã..." value={editForm.asset} onChange={e => setEditForm({...editForm, asset: e.target.value.toUpperCase()})} className="w-24 bg-white border border-slate-300 rounded px-2 py-1.5 text-xs font-bold" />
                    </td>
                    <td className="py-3 px-3">
                       <input type="number" placeholder="SL..." value={editForm.quantity || ""} onChange={e => setEditForm({...editForm, quantity: Number(e.target.value)})} className="w-20 bg-white border border-slate-300 rounded px-2 py-1.5 text-xs text-right" />
                    </td>
                    <td className="py-3 px-3">
                       <input type="text" placeholder="Giá..." value={editForm.avgPrice ? Intl.NumberFormat('vi-VN').format(editForm.avgPrice) : ""} onChange={e => setEditForm({...editForm, avgPrice: Number(e.target.value.replace(/[^0-9]/g, ''))})} className="w-24 bg-white border border-slate-300 rounded px-2 py-1.5 text-xs text-right" />
                    </td>
                    <td className="py-3 px-3">
                       <div className="w-24 bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-xs text-right text-slate-400 font-medium italic overflow-hidden whitespace-nowrap">Chờ ĐB...</div>
                    </td>
                    <td className="py-3 px-3 text-right text-xs italic text-slate-400">...</td>
                    <td className="py-3 px-3 text-right text-xs italic text-slate-400">...</td>
                    <td className="py-3 px-3 flex justify-center gap-2">
                       <button onClick={() => handleSave(null)} disabled={loading} className="text-emerald-600 bg-emerald-100 hover:bg-emerald-200 px-3 py-1 font-bold rounded-lg text-xs flex items-center gap-1">
                          {loading ? <Loader2 size={14} className="animate-spin" /> : "Lưu dòng"}
                       </button>
                       <button onClick={cancelEdit} disabled={loading} className="text-slate-500 hover:bg-slate-200 p-1.5 rounded-lg"><X size={16} /></button>
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
          {investments.length === 0 && !isAddingMode && (
             <div className="text-center py-12 text-slate-400 border-b border-slate-100">
               Chưa có khoản đầu tư nào. Nhấn Thêm trắng để tạo dòng nhập liệu mới.
             </div>
          )}
        </div>
      </section>
    </div>
  );
}
