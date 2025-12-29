import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { FileText, Search, X, ShoppingBag, Printer, Building2 } from "lucide-react";

export default function History() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [patientsMap, setPatientsMap] = useState({});

  // DATA PROFIL RS (Untuk Kop Surat saat Cetak Ulang)
  const [hospitalProfile, setHospitalProfile] = useState({ name: "RS Default", address: "-", phone: "-", email: "-" });

  // STATE FILTER & MODAL
  const [filterDate, setFilterDate] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    // 1. Ambil Transaksi
    const { data: transData } = await supabase.from("transactions").select("*").order("created_at", { ascending: false });

    // 2. Ambil Pasien
    const { data: patData } = await supabase.from("patients").select("id, name, rm_number");
    const pMap = {};
    patData?.forEach((p) => {
      pMap[p.id] = { name: p.name, rm: p.rm_number };
    });
    setPatientsMap(pMap);

    // 3. Ambil Profil RS
    const { data: profilData } = await supabase.from("hospital_profile").select("*").single();
    if (profilData) setHospitalProfile(profilData);

    setTransactions(transData || []);
    setLoading(false);
  };

  const filteredTransactions = transactions.filter((t) => {
    if (!filterDate) return true;
    const transDate = new Date(t.created_at).toISOString().split("T")[0];
    return transDate === filterDate;
  });

  const openDetail = (trans) => {
    setSelectedTransaction(trans);
    setIsModalOpen(true);
  };

  // FUNGSI CETAK ULANG
  const handleReprint = () => {
    window.print();
  };

  return (
    <div className="p-8 font-sans text-slate-800">
      {/* WRAPPER UTAMA: Dikasih class 'no-print' supaya saat ngeprint, tabelnya hilang */}
      <div className="no-print">
        {/* HEADER & FILTER */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2 mb-4 md:mb-0">
            <FileText className="text-cyan-600" /> Riwayat Transaksi
          </h2>

          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-500 uppercase px-2">Filter Tanggal:</span>
            <input type="date" className="border-none outline-none text-slate-700 font-bold bg-transparent cursor-pointer" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
            {filterDate && (
              <button onClick={() => setFilterDate("")} className="text-rose-500 hover:text-rose-700">
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* TABEL TRANSAKSI */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b">
              <tr>
                <th className="p-4">Invoice</th>
                <th className="p-4">Waktu</th>
                <th className="p-4">Pasien</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center">
                    Memuat data...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">
                    Tidak ada data transaksi.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => {
                  const patient = patientsMap[t.patient_id] || { name: "Hapus", rm: "-" };
                  return (
                    <tr key={t.id} onClick={() => openDetail(t)} className="border-b hover:bg-cyan-50 cursor-pointer transition group" title="Klik untuk lihat rincian">
                      <td className="p-4 font-mono font-bold text-slate-600 group-hover:text-cyan-700">{t.invoice_number}</td>
                      <td className="p-4 text-slate-500">
                        {new Date(t.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td className="p-4">
                        <div className="font-bold">{patient.name}</div>
                        <div className="text-xs text-slate-400">{patient.rm}</div>
                      </td>
                      <td className="p-4 font-bold text-emerald-600">Rp {t.total_amount.toLocaleString()}</td>
                      <td className="p-4">
                        <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold uppercase">{t.status}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODAL POP-UP DETAIL (Hanya Muncul di Layar) --- */}
      {isModalOpen && selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in no-print">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-cyan-600 p-4 flex justify-between items-center text-white">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <ShoppingBag size={20} /> Rincian Belanja
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="hover:bg-cyan-700 p-1 rounded-full">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-end border-b pb-4 mb-4">
                <div>
                  <p className="text-xs text-slate-400 uppercase">Invoice</p>
                  <p className="font-mono font-bold text-lg text-slate-700">{selectedTransaction.invoice_number}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 uppercase">Tanggal</p>
                  <p className="font-bold text-sm text-slate-600">{new Date(selectedTransaction.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-4 mb-4 max-h-60 overflow-y-auto">
                {!selectedTransaction.items ? (
                  <p className="text-center text-slate-400 italic text-sm">Item tidak tersedia.</p>
                ) : (
                  <ul className="space-y-3">
                    {selectedTransaction.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between text-sm">
                        <div>
                          <p className="font-bold text-slate-700">{item.name}</p>
                          <p className="text-xs text-slate-400">
                            {item.qty} x Rp {item.price.toLocaleString()}
                          </p>
                        </div>
                        <p className="font-bold text-slate-600">Rp {(item.price * item.qty).toLocaleString()}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex justify-between items-center border-t pt-4 mb-6">
                <span className="font-bold text-slate-500">Total Bayar</span>
                <span className="text-xl font-bold text-emerald-600">Rp {selectedTransaction.total_amount.toLocaleString()}</span>
              </div>

              {/* TOMBOL CETAK ULANG */}
              <button onClick={handleReprint} className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold hover:bg-slate-900 flex justify-center items-center gap-2 shadow-lg">
                <Printer size={20} /> Cetak Struk (Reprint)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- INVOICE TERSEMBUNYI (Hanya Muncul Saat Print) --- */}
      {/* Kita gunakan ID 'invoice-area' supaya CSS @media print bisa mendeteksinya */}
      <div id="invoice-area" className="hidden">
        {selectedTransaction && (
          <div className="p-8">
            {/* KOP SURAT */}
            <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
              <div className="flex justify-center items-center gap-2 text-slate-800 mb-2">
                <Building2 size={32} />
                <h1 className="text-2xl font-bold tracking-wider uppercase">{hospitalProfile.name}</h1>
              </div>
              <p className="text-xs text-slate-500 font-medium">{hospitalProfile.address}</p>
              <p className="text-xs text-slate-500">Telp: {hospitalProfile.phone}</p>
              <p className="text-xs font-bold mt-2 uppercase border border-slate-800 inline-block px-2 rounded">Salinan / Copy</p>
            </div>

            {/* INFO PASIEN */}
            <div className="flex justify-between items-end mb-6">
              <div>
                <p className="text-xs text-slate-400 uppercase">Kepada Yth:</p>
                <p className="font-bold text-lg text-slate-800">{patientsMap[selectedTransaction.patient_id]?.name || "..."}</p>
                <p className="text-sm text-slate-500">{patientsMap[selectedTransaction.patient_id]?.rm || "..."}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 uppercase">No Invoice:</p>
                <p className="font-bold text-slate-700">{selectedTransaction.invoice_number}</p>
                <p className="text-xs text-slate-500">{new Date(selectedTransaction.created_at).toLocaleDateString()}</p>
              </div>
            </div>

            {/* TABEL ITEM */}
            <table className="w-full text-sm mb-6">
              <thead className="border-b-2 border-slate-100">
                <tr className="text-left text-slate-500">
                  <th className="py-2">Item</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedTransaction.items ? (
                  selectedTransaction.items.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-50">
                      <td className="py-2 font-medium text-slate-700">
                        {item.name}
                        <div className="text-xs text-slate-400 font-normal">@ Rp {item.price.toLocaleString()}</div>
                      </td>
                      <td className="py-2 text-center">{item.qty}</td>
                      <td className="py-2 text-right font-bold text-slate-700">Rp {(item.price * item.qty).toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center py-4">
                      Data item tidak tersedia
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* FOOTER */}
            <div className="flex justify-between items-center border-t-2 border-slate-800 pt-4 mb-8">
              <span className="text-xl font-bold text-slate-800">TOTAL</span>
              <span className="text-2xl font-bold text-cyan-600">Rp {selectedTransaction.total_amount.toLocaleString()}</span>
            </div>

            <div className="text-center mt-12 text-xs text-slate-400">
              <p>Terima kasih atas kepercayaan Anda.</p>
              <p>Semoga lekas sembuh.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
