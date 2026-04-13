import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Family Finance App",
  description: "Quản lý dòng tiền gia đình, phân bổ ngân sách",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen font-sans flex flex-col">
        <Navbar />
        <main className="flex-1 pb-20 md:pb-0">
          {children}
        </main>
      </body>
    </html>
  );
}
