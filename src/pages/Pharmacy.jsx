import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Pill, Plus, Trash2, Edit, Save, X, Search } from "lucide-react";

export default function Pharmacy() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  // State Form
  const [form, setForm] = useState({ name: "", stock: "", price: "", category: "Tablet" });

  // State untuk Mode Edit
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("medicines").select("*").order("name", { ascending: true });
    if (error) console.error(error);
    else setMedicines(data);
    setLoading(false);
  };

  // --- FUNGSI SIMPAN (BISA TAMBAH BARU / UPDATE) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) return alert("Lengkapi data obat!");

    setLoading(true);

    if (isEditing) {
      // LOGIKA UPDATE (EDIT)
      const { error } = await supabase
        .from("medicines")
        .update({
          name: form.name,
          stock: parseInt(form.stock),
          price: parseInt(form.price),
          category: form.category,
        })
        .eq("id", editId);

      if (!error) {
        alert("Data obat berhasil diperbarui!");
        resetForm();
        fetchMedicines();
      } else {
        alert("Gagal update: " + error.message);
      }
    } else {
      // LOGIKA INSERT (TAMBAH BARU)
      const { error } = await supabase.from("medicines").insert([
        {
          name: form.name,
          stock: parseInt(form.stock),
          price: parseInt(form.price),
          category: form.category,
        },
      ]);

      if (!error) {
        alert("Obat baru berhasil ditambahkan!");
        resetForm();
        fetchMedicines();
      } else {
        alert("Gagal simpan: " + error.message);
      }
    }
    setLoading(false);
  };

  // --- FUNGSI HAPUS ---
  const handleDelete = async (id) => {
    if (confirm("Yakin ingin menghapus obat ini? Data yang sudah dihapus tidak bisa dikembalikan.")) {
      const { error } = await supabase.from("medicines").delete().eq("id", id);
      if (!error) {
        fetchMedicines(); // Refresh tabel
      } else {
        alert("Gagal hapus: " + error.message);
      }
    }
  };

  // --- FUNGSI PERSIAPAN EDIT ---
  const handleEditClick = (item) => {
    // Isi form dengan data yang mau diedit
    setForm({
      name: item.name,
      stock: item.stock,
      price: item.price,
      category: item.category || "Tablet",
    });
    setEditId(item.id);
    setIsEditing(true);
    // Scroll ke atas biar user sadar formnya berubah
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // --- FUNGSI BATAL EDIT ---
  const resetForm = () => {
    setForm({ name: "", stock: "", price: "", category: "Tablet" });
    setIsEditing(false);
    setEditId(null);
  };

  return (
    <div className="p-8 font-sans text-slate-800">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Pill className="text-cyan-600" /> Farmasi & Stok Obat
      </h2>

      {/* --- FORM INPUT / EDIT --- */}
      <div className={`bg-white p-6 rounded-xl shadow-sm border-t-4 mb-8 transition-all ${isEditing ? "border-yellow-400" : "border-cyan-500"}`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg text-slate-700 flex items-center gap-2">
            {isEditing ? <Edit size={20} className="text-yellow-600" /> : <Plus size={20} className="text-cyan-600" />}
            {isEditing ? "Edit Data Obat" : "Input Obat Baru"}
          </h3>
          {isEditing && (
            <button onClick={resetForm} className="text-slate-400 hover:text-rose-500 flex items-center gap-1 text-sm font-bold">
              <X size={18} /> Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Nama Obat"
            className="border p-2 rounded focus:outline-cyan-500 md:col-span-2"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <div className="relative">
            <span className="absolute left-3 top-2 text-slate-400 text-xs font-bold">Rp</span>
            <input
              type="number"
              placeholder="Harga"
              className="w-full border p-2 pl-8 rounded focus:outline-cyan-500"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>

          <div className="flex gap-2">
            <input type="number" placeholder="Stok" className="w-full border p-2 rounded focus:outline-cyan-500" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            <select className="border p-2 rounded bg-white" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>Tablet</option>
              <option>Sirup</option>
              <option>Kapsul</option>
              <option>Injeksi</option>
              <option>Salep</option>
              <option>Lainnya</option>
            </select>
          </div>

          <button
            type="submit"
            className={`text-white font-bold py-2 rounded transition flex justify-center items-center gap-2 ${isEditing ? "bg-yellow-500 hover:bg-yellow-600" : "bg-cyan-600 hover:bg-cyan-700"}`}
          >
            {isEditing ? <Save size={18} /> : <Plus size={18} />}
            {isEditing ? "Simpan Perubahan" : "Tambah Stok"}
          </button>
        </form>
      </div>

      {/* --- TABEL DAFTAR OBAT --- */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
            <tr>
              <th className="p-4">Nama Obat</th>
              <th className="p-4">Kategori</th>
              <th className="p-4">Harga Satuan</th>
              <th className="p-4">Sisa Stok</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {medicines.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 border-b">
                <td className="p-4 font-bold text-slate-700">{item.name}</td>
                <td className="p-4 text-slate-500">{item.category}</td>
                <td className="p-4 font-mono">Rp {item.price.toLocaleString()}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded font-bold text-xs ${item.stock < 10 ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"}`}>{item.stock} unit</span>
                </td>
                <td className="p-4 text-center flex justify-center gap-2">
                  <button onClick={() => handleEditClick(item)} className="p-2 text-yellow-500 hover:bg-yellow-50 rounded transition" title="Edit Obat">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded transition" title="Hapus Obat">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {medicines.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-400 italic">
                  Belum ada data obat. Silakan input di atas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
