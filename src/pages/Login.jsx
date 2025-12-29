import React, { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Building2, Lock, Mail } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    // Perintah sakti Supabase untuk Login
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      setErrorMsg("Login Gagal: Email atau Password salah!");
    }
    // Jika berhasil, Supabase akan otomatis menyimpan 'session' di browser.
    // Kita tidak perlu redirect manual, App.jsx akan mendeteksi perubahan session.
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        {/* Logo Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
            <Building2 size={32} />
          </div>
          <h2 className="text-3xl font-bold text-slate-800">SIMRS Pro</h2>
          <p className="text-slate-500">Silakan login untuk akses sistem</p>
        </div>

        {/* Form Login */}
        <form onSubmit={handleLogin} className="space-y-6">
          {errorMsg && <div className="rounded-lg bg-rose-100 p-3 text-center text-sm font-medium text-rose-600">{errorMsg}</div>}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email Admin</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400" size={20} />
              <input
                type="email"
                required
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="admin@simrs.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-400" size={20} />
              <input
                type="password"
                required
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full rounded-lg bg-cyan-700 py-3 font-bold text-white hover:bg-cyan-800 disabled:bg-slate-400 transition-all">
            {loading ? "Memproses..." : "Masuk Dashboard"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">&copy; 2025 RS Sehat Sentosa. All rights reserved.</div>
      </div>
    </div>
  );
}
