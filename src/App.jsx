import { useState, useEffect } from "react";
import { supabase } from "./lib/supabaseClient";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Login from "./pages/Login"; // <--- Import Halaman Login
import Pharmacy from "./pages/Pharmacy";
import Cashier from "./pages/Cashier";
import Settings from "./pages/Settings";
import History from "./pages/History";

export default function App() {
  const [session, setSession] = useState(null); // Menyimpan status login
  const [activePage, setActivePage] = useState("dashboard");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Cek apakah user sudah login sebelumnya (di refresh)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // 2. Pasang pendengar (listener) jika ada login/logout
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Tampilkan loading sebentar saat ngecek status login
  if (loading) {
    return <div className="flex h-screen items-center justify-center">Memuat Sistem...</div>;
  }

  // LOGIKA UTAMA: Kalau tidak ada session, TAMPILKAN LOGIN SAJA
  if (!session) {
    return <Login />;
  }

  // Kalau ada session, tampilkan Dashboard lengkap
  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      <Sidebar activePage={activePage} setPage={setActivePage} />

      <main className="ml-64 w-full transition-all duration-300">
        {/* Header Kecil Info User */}
        <div className="bg-white px-8 py-3 shadow-sm flex justify-between items-center text-sm">
          <span className="text-slate-500">Sistem Informasi Manajemen Rumah Sakit</span>
          <span className="font-medium text-cyan-700">User: {session.user.email}</span>
        </div>

        {activePage === "dashboard" && <Dashboard />}
        {activePage === "patients" && <Patients />}
        {activePage === "pharmacy" && <Pharmacy />}
        {activePage === "cashier" && <Cashier />}
        {activePage === "settings" && <Settings />}
        {activePage === "history" && <History />}
      </main>
    </div>
  );
}
