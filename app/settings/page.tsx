import { getFundsData } from "@/lib/google-sheets";
import SettingsTabs from "./SettingsTabs";

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const funds = await getFundsData();

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 animate-in slide-in-from-right-8 fade-in duration-500 min-h-screen">
      <header className="mb-6">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-900 to-indigo-600">
          Cấu hình Hệ thống
        </h1>
        <p className="text-slate-500 mt-2">Đề ra mục tiêu ngân sách & cấu hình cấu trúc quỹ dài hạn.</p>
      </header>

      <section className="bg-white rounded-[2rem] shadow-sm border border-slate-100 min-h-[500px] overflow-hidden">
        <SettingsTabs funds={funds} />
      </section>
    </div>
  );
}
