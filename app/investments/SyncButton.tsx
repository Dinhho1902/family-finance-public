"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

export default function SyncButton() {
  const [loading, setLoading] = useState(false);

  const handleSync = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/investments/sync", {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.updatedCount > 0 ? `Đã đồng bộ giá thành công cho ${data.updatedCount} mã chứng khoán!` : `Đã rà soát nhưng không có biến động giá hoặc mã không hợp lệ.`);
        window.location.reload();
      } else {
        alert("Lỗi đồng bộ: " + data.error);
      }
    } catch {
      alert("Lỗi kết nối khi đồng bộ!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSync}
      disabled={loading}
      className={`flex items-center gap-2 bg-white border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50 font-bold py-2 px-5 rounded-2xl shadow-sm transition-all focus:outline-none ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105'}`}
    >
      <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
      {loading ? "Đang dò tìm..." : "Làm mới Giá Thị trường"}
    </button>
  );
}
