"use client";

import { useState } from "react";
import FundManager from "./FundManager";
import PlanForm from "./PlanForm"; // Move the old form here

import { Fund } from "@/lib/google-sheets";

export default function SettingsTabs({ funds }: { funds: Fund[] }) {
  const [activeTab, setActiveTab] = useState<"FUNDS" | "BUDGET">("BUDGET");

  return (
    <>
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveTab("BUDGET")}
          className={`flex-1 py-4 font-bold text-sm text-center transition-colors ${activeTab === "BUDGET" ? "text-orange-600 border-b-2 border-orange-500 bg-orange-50/30" : "text-slate-500 hover:bg-slate-50"}`}
        >
          Kế hoạch Tháng
        </button>
        <button
          onClick={() => setActiveTab("FUNDS")}
          className={`flex-1 py-4 font-bold text-sm text-center transition-colors ${activeTab === "FUNDS" ? "text-indigo-600 border-b-2 border-indigo-500 bg-indigo-50/30" : "text-slate-500 hover:bg-slate-50"}`}
        >
          Quản lý Quỹ Mục tiêu
        </button>
      </div>

      <div className="p-6 md:p-8">
         {activeTab === "BUDGET" ? <PlanForm funds={funds} /> : <FundManager initialFunds={funds} />}
      </div>
    </>
  );
}
