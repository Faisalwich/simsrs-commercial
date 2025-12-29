import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { ShoppingCart, Printer, Trash2, Plus, Building2, Stethoscope, Pill } from "lucide-react";

export default function Cashier() {
  const [patients, setPatients] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [hospitalProfile, setHospitalProfile] = useState({ name: "RS Default", address: "-", phone: "-", email: "-" });
  const [cart, setCart] = useState([]);
  const [invoiceNo, setInvoiceNo] = useState("");

  const fetchAllData = async () => {
    const { data: dataPasien } = await supabase.from("patients").select("*").order("name", { ascending: true });
    const { data: dataObat } = await supabase.from("medicines").select("*").order("name", { ascending: true });
    const { data: dataDokter } = await supabase.from("doctors").select("*").eq("status", "Aktif").order("name", { ascending: true });
    const { data: dataProfil } = await supabase.from("hospital_profile").select("*").single();

    setPatients(dataPasien || []);
    setMedicines(dataObat || []);
    setDoctors(dataDokter || []);
    if (dataProfil) setHospitalProfile(dataProfil);
  };

  useEffect(() => {
    setInvoiceNo(`INV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(Math.random() * 1000)}`);
    fetchAllData();
  }, []);

  const addToCart = (item, type, customName = null, customPrice = null) => {
    const itemName = customName || item.name;
    const itemPrice = customPrice || item.price || item.fee;
    const itemId = item.id || null;

    const itemExist = cart.find((i) => i.name === itemName);

    if (itemExist) {
      if (type === "medicine") {
        const currentStock = medicines.find((m) => m.id === itemId)?.stock || 0;
        if (itemExist.qty + 1 > currentStock) return alert("Stok obat tidak mencukupi!");
      }
      setCart(cart.map((i) => (i.name === itemName ? { ...i, qty: i.qty + 1 } : i)));
    } else {
      if (type === "medicine" && item.stock <= 0) return alert("Stok obat habis!");
      setCart([...cart, { id: itemId, name: itemName, price: parseInt(itemPrice), qty: 1, type: type }]);
    }
  };

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  const handlePrintAndPay = async () => {
    if (!selectedPatient) return alert("Pilih pasien dulu!");
    if (cart.length === 0) return alert("Keranjang kosong!");

    // UPDATE: SIMPAN ITEM KERANJANG (CART) KE DATABASE
    const { error: transError } = await supabase.from("transactions").insert([
      {
        invoice_number: invoiceNo,
        patient_id: selectedPatient.id,
        total_amount: totalAmount,
        status: "Lunas",
        items: cart, // <--- INI BAGIAN PENTINGNYA (Simpan JSON)
      },
    ]);

    if (transError) return alert("Gagal transaksi: " + transError.message);

    const medicineItems = cart.filter((item) => item.type === "medicine");
    for (const item of medicineItems) {
      const currentData = medicines.find((m) => m.id === item.id);
      if (currentData) {
        const newStock = currentData.stock - item.qty;
        await supabase.from("medicines").update({ stock: newStock }).eq("id", item.id);
      }
    }

    window.print();
    setTimeout(() => {
      alert("Transaksi Selesai!");
      setCart([]);
      setSelectedPatient(null);
      setInvoiceNo(`INV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(Math.random() * 1000)}`);
      fetchAllData();
    }, 1000);
  };

  return (
    <div className="p-8 font-sans h-screen flex flex-col md:flex-row gap-6">
      <div className="w-full md:w-2/3 space-y-6 no-print">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ShoppingCart className="text-cyan-600" /> Kasir & Billing
        </h2>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <label className="text-xs font-bold text-slate-500 uppercase">Tagihan Untuk Pasien:</label>
          <select
            className="w-full mt-2 p-3 border rounded-lg bg-slate-50 font-bold text-slate-700"
            onChange={(e) => {
              const p = patients.find((x) => x.id == e.target.value);
              setSelectedPatient(p);
            }}
            value={selectedPatient?.id || ""}
          >
            <option value="">-- Pilih Pasien --</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.rm_number} - {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-[500px] overflow-y-auto">
          <div className="mb-6">
            <h3 className="font-bold text-slate-600 mb-3 flex items-center gap-2 border-b pb-2">
              <Stethoscope size={18} /> Jasa Medis
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <button
                onClick={() => addToCart({}, "service", "Biaya Admin RS", 10000)}
                className="p-4 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-sm flex flex-col items-center justify-center gap-1"
              >
                <Plus size={20} /> Admin (10rb)
              </button>
              {doctors.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => addToCart(doc, "service", `Jasa ${doc.name}`, doc.fee)}
                  className="p-3 rounded-lg border border-cyan-100 bg-cyan-50 text-cyan-800 hover:bg-cyan-100 text-left transition-all relative group"
                >
                  <div className="font-bold text-sm truncate">{doc.name}</div>
                  <div className="text-xs opacity-70 mb-1">{doc.specialist}</div>
                  <div className="font-bold text-cyan-700">Rp {doc.fee.toLocaleString()}</div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-bold text-slate-600 mb-3 flex items-center gap-2 border-b pb-2">
              <Pill size={18} /> Obat & Farmasi
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {medicines.map((obat) => (
                <button
                  key={obat.id}
                  onClick={() => addToCart(obat, "medicine")}
                  disabled={obat.stock <= 0}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    obat.stock <= 0 ? "bg-slate-100 opacity-50 cursor-not-allowed border-slate-200" : "bg-white border-slate-100 hover:border-cyan-500 shadow-sm"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <p className="font-bold text-slate-700 truncate">{obat.name}</p>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${obat.stock < 10 ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"}`}>Stok: {obat.stock}</span>
                  </div>
                  <p className="text-sm font-bold text-cyan-600 mt-1">Rp {obat.price.toLocaleString()}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div id="invoice-area" className="w-full md:w-1/3 bg-white p-8 rounded-2xl shadow-lg border border-slate-100 flex flex-col justify-between h-full relative">
        <div>
          <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
            <div className="flex justify-center items-center gap-2 text-slate-800 mb-2">
              <Building2 size={32} />
              <h1 className="text-2xl font-bold tracking-wider uppercase">{hospitalProfile.name}</h1>
            </div>
            <p className="text-xs text-slate-500 font-medium">{hospitalProfile.address}</p>
            <p className="text-xs text-slate-500">Telp: {hospitalProfile.phone}</p>
          </div>
          <div className="flex justify-between items-end mb-6">
            <div>
              <p className="text-xs text-slate-400 uppercase">Kepada Yth:</p>
              <p className="font-bold text-lg text-slate-800">{selectedPatient?.name || "..."}</p>
              <p className="text-sm text-slate-500">{selectedPatient?.rm_number || "..."}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 uppercase">No Invoice:</p>
              <p className="font-bold text-slate-700">{invoiceNo}</p>
              <p className="text-xs text-slate-500">{new Date().toLocaleDateString()}</p>
            </div>
          </div>
          <table className="w-full text-sm mb-6">
            <thead className="border-b-2 border-slate-100">
              <tr className="text-left text-slate-500">
                <th className="py-2">Item</th>
                <th className="py-2 text-center">Qty</th>
                <th className="py-2 text-right">Total</th>
                <th className="py-2 w-8 no-print"></th>
              </tr>
            </thead>
            <tbody>
              {cart.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center italic text-slate-300 py-4">
                    Belum ada item
                  </td>
                </tr>
              ) : (
                cart.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-50">
                    <td className="py-2 font-medium text-slate-700">
                      {item.name}
                      <div className="text-xs text-slate-400 font-normal">@ Rp {item.price.toLocaleString()}</div>
                    </td>
                    <td className="py-2 text-center">{item.qty}</td>
                    <td className="py-2 text-right font-bold text-slate-700">Rp {(item.price * item.qty).toLocaleString()}</td>
                    <td className="text-right no-print">
                      <button onClick={() => removeFromCart(idx)} className="text-rose-400 hover:text-rose-600">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div>
          <div className="flex justify-between items-center border-t-2 border-slate-800 pt-4 mb-8">
            <span className="text-xl font-bold text-slate-800">TOTAL TAGIHAN</span>
            <span className="text-2xl font-bold text-cyan-600">Rp {totalAmount.toLocaleString()}</span>
          </div>
          <button
            onClick={handlePrintAndPay}
            disabled={!selectedPatient || cart.length === 0}
            className="no-print mt-6 w-full bg-cyan-700 text-white py-4 rounded-xl font-bold text-lg hover:bg-cyan-800 disabled:bg-slate-300 flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-200"
          >
            <Printer size={24} /> Simpan & Cetak Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
