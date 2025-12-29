import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Users, CreditCard, Activity, AlertTriangle, TrendingUp, Calendar, ArrowUpRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalIncome: 0,
    totalMedicines: 0,
    lowStockCount: 0,
  });

  const [incomeData, setIncomeData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);

    // 1. Hitung Total Pasien
    const { count: patientCount } = await supabase.from("patients").select("*", { count: "exact", head: true });

    // 2. Hitung Total Obat & Stok Menipis (di bawah 10)
    const { data: medicines } = await supabase.from("medicines").select("stock");
    const totalMeds = medicines?.length || 0;
    const lowStock = medicines?.filter((m) => m.stock < 10).length || 0;

    // 3. Hitung Total Pendapatan & Data Grafik
    const { data: transactions } = await supabase.from("transactions").select("total_amount, created_at").order("created_at", { ascending: true });

    const totalMoney = transactions?.reduce((acc, curr) => acc + curr.total_amount, 0) || 0;

    // Olah Data untuk Grafik (Mengelompokkan pendapatan per Tanggal)
    // Format: { name: '28 Des', income: 500000 }
    const chartMap = {};
    transactions?.forEach((t) => {
      const date = new Date(t.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
      if (chartMap[date]) {
        chartMap[date] += t.total_amount;
      } else {
        chartMap[date] = t.total_amount;
      }
    });

    // Ubah object ke array biar bisa dibaca Recharts
    const chartArray = Object.keys(chartMap).map((key) => ({
      name: key,
      income: chartMap[key],
    }));

    setStats({
      totalPatients: patientCount || 0,
      totalIncome: totalMoney,
      totalMedicines: totalMeds,
      lowStockCount: lowStock,
    });
    setIncomeData(chartArray);
    setLoading(false);
  };

  // Komponen Kartu Ringkasan
  const StatCard = ({ title, value, icon: Icon, color, subText }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`p-4 rounded-xl ${color} text-white shadow-lg shadow-cyan-100`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 mt-1">{loading ? "..." : value}</h3>
        {subText && <p className="text-xs text-slate-400 mt-1">{subText}</p>}
      </div>
    </div>
  );

  return (
    <div className="p-8 font-sans animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm mt-1">Pantau performa rumah sakit secara real-time.</p>
        </div>
        <button onClick={fetchDashboardData} className="text-sm text-cyan-600 font-bold hover:underline">
          Refresh Data
        </button>
      </div>

      {/* 1. KARTU STATISTIK UTAMA */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Pendapatan" value={`Rp ${stats.totalIncome.toLocaleString()}`} icon={CreditCard} color="bg-emerald-500" subText="Semua transaksi lunas" />
        <StatCard title="Total Pasien" value={stats.totalPatients} icon={Users} color="bg-cyan-600" subText="Pasien terdaftar" />
        <StatCard title="Item Obat" value={stats.totalMedicines} icon={Activity} color="bg-indigo-500" subText="Jenis obat tersedia" />
        <StatCard title="Stok Menipis" value={stats.lowStockCount} icon={AlertTriangle} color={stats.lowStockCount > 0 ? "bg-rose-500 animate-pulse" : "bg-slate-400"} subText="Perlu restock segera" />
      </div>

      {/* 2. AREA GRAFIK & INFO LAIN */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* GRAFIK PENDAPATAN (KIRI - LEBAR) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-500" /> Grafik Pendapatan
            </h3>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Trend Keuangan</span>
          </div>

          <div className="h-64 w-full">
            {incomeData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={incomeData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={(value) => `Rp${value / 1000}k`} />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} formatter={(value) => [`Rp ${value.toLocaleString()}`, "Pendapatan"]} />
                  <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300">
                <Calendar size={48} className="mb-2 opacity-20" />
                <p>Belum ada data transaksi untuk ditampilkan grafik.</p>
                <p className="text-xs mt-1">Coba lakukan pembayaran di menu Kasir.</p>
              </div>
            )}
          </div>
        </div>

        {/* INFO SAMPING (KANAN - SEMPIT) */}
        <div className="bg-gradient-to-br from-cyan-800 to-cyan-900 p-6 rounded-2xl shadow-lg text-white flex flex-col justify-between relative overflow-hidden">
          {/* Hiasan Background */}
          <div className="absolute top-[-20px] right-[-20px] opacity-10">
            <Activity size={150} />
          </div>

          <div>
            <h3 className="text-xl font-bold mb-1">SIMRS Pro</h3>
            <p className="text-cyan-200 text-sm">Versi 1.0.0 (MVP)</p>

            <div className="mt-8 space-y-4">
              <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                <p className="text-xs text-cyan-200 uppercase">Status Sistem</p>
                <p className="font-bold flex items-center gap-2 text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Online & Stabil
                </p>
              </div>
              <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                <p className="text-xs text-cyan-200 uppercase">Database</p>
                <p className="font-bold">Supabase Connected</p>
              </div>
            </div>
          </div>

          <button className="mt-8 bg-white text-cyan-900 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-cyan-50 transition shadow-lg">
            <ArrowUpRight size={20} />
            Laporan Lengkap
          </button>
        </div>
      </div>
    </div>
  );
}
