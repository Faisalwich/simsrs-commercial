import React from "react";
import { supabase } from "../lib/supabaseClient";
import { LayoutDashboard, Users, Pill, LogOut, Building2, CreditCard, Settings, FileText } from "lucide-react";

export default function Sidebar({ activePage, setPage }) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { id: "patients", label: "Data Pasien", icon: <Users size={20} /> },
    { id: "pharmacy", label: "Farmasi & Obat", icon: <Pill size={20} /> },
    { id: "cashier", label: "Kasir & Billing", icon: <CreditCard size={20} /> },
    // MENU BARU: LAPORAN
    { id: "history", label: "Laporan Transaksi", icon: <FileText size={20} /> },
    { id: "settings", label: "Pengaturan RS", icon: <Settings size={20} /> },
  ];

  return (
    <aside className="fixed top-0 left-0 z-40 h-screen w-64 bg-gradient-to-b from-cyan-800 to-cyan-900 text-white transition-transform no-print">
      <div className="flex h-20 items-center justify-center border-b border-cyan-700/50 shadow-sm">
        <Building2 className="mr-2 h-8 w-8 text-cyan-300" />
        <h1 className="text-2xl font-bold tracking-wider">
          SIMRS<span className="font-light text-cyan-300">Pro</span>
        </h1>
      </div>
      <div className="py-6 px-3">
        <p className="mb-4 px-4 text-xs font-semibold uppercase tracking-widest text-cyan-400">Menu Utama</p>
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setPage(item.id)}
                className={`flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  activePage === item.id ? "bg-white/10 text-white shadow-lg border-l-4 border-cyan-400" : "text-cyan-100 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.icon}
                <span className="ml-3">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute bottom-0 w-full p-6">
        <button
          onClick={() => supabase.auth.signOut()}
          className="flex w-full items-center justify-center rounded-lg border border-cyan-600 bg-cyan-800/50 py-3 text-sm font-medium text-cyan-100 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors"
        >
          <LogOut size={18} className="mr-2" /> Logout System
        </button>
      </div>
    </aside>
  );
}
