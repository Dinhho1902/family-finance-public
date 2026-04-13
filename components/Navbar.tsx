"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PieChart, ListPlus, TrendingUp, Settings, PiggyBank, Coins } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Dashboard", icon: PieChart },
    { href: "/transactions/new", label: "Ghi chép", icon: ListPlus },
    { href: "/investments", label: "Đầu tư", icon: TrendingUp },
    { href: "/savings", label: "Tiết kiệm", icon: PiggyBank },
    { href: "/gold", label: "Vàng", icon: Coins },
    { href: "/settings", label: "Cấu hình", icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-md border-t border-slate-200 z-50 md:sticky md:top-0 md:bottom-auto md:border-b md:border-t-0 md:bg-white/90">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex justify-between md:justify-start md:space-x-8 h-16">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex flex-col md:flex-row items-center justify-center w-full md:w-auto px-2 py-1 space-y-1 md:space-y-0 md:space-x-2 transition-colors ${
                  isActive ? "text-indigo-600" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <div className={`p-1 rounded-xl transition-all duration-300 ${isActive ? 'bg-indigo-50' : 'bg-transparent'}`}>
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`text-[10px] md:text-sm font-medium ${isActive ? 'font-semibold' : ''}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
