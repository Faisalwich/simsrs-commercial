import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Settings as SettingsIcon, Save, Building2, Stethoscope, Plus, Trash2, Edit, LayoutGrid } from "lucide-react";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("profile"); // 'profile', 'doctors', 'polys'
  const [loading, setLoading] = useState(false);

  // STATE PROFIL
  const [profile, setProfile] = useState({ name: "", address: "", phone: "", email: "" });

  // STATE DOKTER
  const [doctors, setDoctors] = useState([]);
  const [doctorForm, setDoctorForm] = useState({ name: "", specialist: "Umum", fee: 0, status: "Aktif" });
  const [isEditingDoctor, setIsEditingDoctor] = useState(null);

  // STATE POLI (BARU)
  const [polys, setPolys] = useState([]);
  const [polyForm, setPolyForm] = useState({ name: "", description: "" });

  // LOAD DATA
  useEffect(() => {
    fetchProfile();
    fetchDoctors();
    fetchPolys();
  }, []);

  const fetchProfile = async () => {
    const { data } = await supabase.from("hospital_profile").select("*").single();
    if (data) setProfile(data);
  };
  const fetchDoctors = async () => {
    const { data } = await supabase.from("doctors").select("*").order("name", { ascending: true });
    setDoctors(data || []);
  };
  const fetchPolys = async () => {
    const { data } = await supabase.from("polyclinics").select("*").order("name", { ascending: true });
    setPolys(data || []);
  };

  // --- LOGIKA SIMPAN ---
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    const updates = { id: 1, ...profile, updated_at: new Date() };
    const { error } = await supabase.from("hospital_profile").upsert(updates);
    if (!error) alert("Profil RS Tersimpan!");
    setLoading(false);
  };

  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    if (!doctorForm.name) return alert("Nama wajib diisi!");
    const query = isEditingDoctor ? supabase.from("doctors").update(doctorForm).eq("id", isEditingDoctor) : supabase.from("doctors").insert([doctorForm]);
    const { error } = await query;
    if (!error) {
      alert("Data Dokter Disimpan!");
      setDoctorForm({ name: "", specialist: "Umum", fee: 0, status: "Aktif" });
      setIsEditingDoctor(null);
      fetchDoctors();
    }
  };

  const handleSavePoly = async (e) => {
    e.preventDefault();
    if (!polyForm.name) return alert("Nama Poli wajib diisi!");
    const { error } = await supabase.from("polyclinics").insert([polyForm]);
    if (!error) {
      alert("Poli Baru Ditambahkan!");
      setPolyForm({ name: "", description: "" });
      fetchPolys();
    } else {
      alert(error.message);
    }
  };

  const handleDeleteDoctor = async (id) => {
    if (confirm("Hapus dokter ini?")) {
      await supabase.from("doctors").delete().eq("id", id);
      fetchDoctors();
    }
  };

  const handleDeletePoly = async (id) => {
    if (confirm("Hapus poli ini?")) {
      await supabase.from("polyclinics").delete().eq("id", id);
      fetchPolys();
    }
  };

  const formatRupiah = (num) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(num);

  return (
    <div className="p-8 font-sans max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-800">
        <SettingsIcon className="text-cyan-600" /> Pengaturan Sistem
      </h2>

      {/* NAVIGASI 3 TAB */}
      <div className="flex gap-4 mb-6 border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setActiveTab("profile")}
          className={`pb-3 px-4 font-bold text-sm whitespace-nowrap transition-all ${activeTab === "profile" ? "text-cyan-600 border-b-4 border-cyan-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          Profil Rumah Sakit
        </button>
        <button
          onClick={() => setActiveTab("doctors")}
          className={`pb-3 px-4 font-bold text-sm whitespace-nowrap transition-all ${activeTab === "doctors" ? "text-cyan-600 border-b-4 border-cyan-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          Data Dokter & Tarif
        </button>
        <button
          onClick={() => setActiveTab("polys")}
          className={`pb-3 px-4 font-bold text-sm whitespace-nowrap transition-all ${activeTab === "polys" ? "text-cyan-600 border-b-4 border-cyan-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          Unit & Poli Layanan
        </button>
      </div>

      {/* TAB 1: PROFIL */}
      {activeTab === "profile" && (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 animate-fade-in">
          <div className="flex items-center gap-4 mb-8 p-4 bg-cyan-50 rounded-lg border border-cyan-100 text-cyan-800">
            <Building2 size={32} />
            <div>
              <h3 className="font-bold">Identitas Instansi</h3>
              <p className="text-sm">Info ini muncul di Kop Surat.</p>
            </div>
          </div>
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div>
              <label className="text-sm font-bold text-slate-600">Nama RS</label>
              <input className="w-full border p-3 rounded-lg font-bold" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-600">Alamat</label>
              <textarea rows="2" className="w-full border p-3 rounded-lg" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })}></textarea>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-bold text-slate-600">Telepon</label>
                <input className="w-full border p-3 rounded-lg" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-600">Email</label>
                <input className="w-full border p-3 rounded-lg" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
              </div>
            </div>
            <button disabled={loading} className="bg-cyan-700 text-white font-bold py-3 px-8 rounded-xl hover:bg-cyan-800 flex items-center gap-2">
              <Save size={20} /> Simpan Profil
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: DOKTER */}
      {activeTab === "doctors" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in">
          <div className="md:col-span-1">
            <div className={`bg-white p-6 rounded-xl shadow-sm border-t-4 ${isEditingDoctor ? "border-yellow-400" : "border-cyan-500"}`}>
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                {isEditingDoctor ? <Edit size={20} /> : <Stethoscope size={20} />} {isEditingDoctor ? "Edit Dokter" : "Tambah Dokter"}
              </h3>
              <form onSubmit={handleSaveDoctor} className="space-y-4">
                <input className="w-full border p-2 rounded" placeholder="Nama Dokter" value={doctorForm.name} onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })} />
                <select className="w-full border p-2 rounded bg-white" value={doctorForm.specialist} onChange={(e) => setDoctorForm({ ...doctorForm, specialist: e.target.value })}>
                  <option>Umum</option>
                  <option>Gigi</option>
                  <option>Kandungan</option>
                  <option>Anak</option>
                  <option>Bedah</option>
                  <option>Penyakit Dalam</option>
                </select>
                <input type="number" className="w-full border p-2 rounded" placeholder="Tarif (Rp)" value={doctorForm.fee} onChange={(e) => setDoctorForm({ ...doctorForm, fee: e.target.value })} />
                <div className="flex gap-2">
                  <button className="flex-1 bg-cyan-600 text-white font-bold py-2 rounded hover:bg-cyan-700">Simpan</button>
                  {isEditingDoctor && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingDoctor(null);
                        setDoctorForm({ name: "", specialist: "Umum", fee: 0, status: "Aktif" });
                      }}
                      className="bg-slate-200 px-3 rounded"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 font-bold uppercase border-b">
                  <tr>
                    <th className="p-3">Nama</th>
                    <th className="p-3">Spesialis</th>
                    <th className="p-3">Tarif</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc.id} className="border-b hover:bg-slate-50">
                      <td className="p-3 font-bold">{doc.name}</td>
                      <td className="p-3">{doc.specialist}</td>
                      <td className="p-3 font-mono text-cyan-700">{formatRupiah(doc.fee)}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => {
                            setDoctorForm(doc);
                            setIsEditingDoctor(doc.id);
                          }}
                          className="text-yellow-500 hover:text-yellow-600 mx-1"
                        >
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDeleteDoctor(doc.id)} className="text-rose-500 hover:text-rose-600 mx-1">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: POLI (BARU) */}
      {activeTab === "polys" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in">
          <div className="md:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-cyan-500">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <LayoutGrid size={20} className="text-cyan-600" /> Tambah Poli Baru
              </h3>
              <form onSubmit={handleSavePoly} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500">Nama Poli</label>
                  <input className="w-full border p-2 rounded" placeholder="Contoh: Poli Mata" value={polyForm.name} onChange={(e) => setPolyForm({ ...polyForm, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500">Keterangan</label>
                  <textarea
                    rows="2"
                    className="w-full border p-2 rounded"
                    placeholder="Deskripsi singkat..."
                    value={polyForm.description}
                    onChange={(e) => setPolyForm({ ...polyForm, description: e.target.value })}
                  ></textarea>
                </div>
                <button className="w-full bg-cyan-600 text-white font-bold py-2 rounded hover:bg-cyan-700 flex justify-center items-center gap-2">
                  <Plus size={18} /> Tambah Poli
                </button>
              </form>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 font-bold uppercase border-b">
                  <tr>
                    <th className="p-4">Nama Poli</th>
                    <th className="p-4">Keterangan</th>
                    <th className="p-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {polys.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="p-6 text-center text-slate-400">
                        Belum ada data poli.
                      </td>
                    </tr>
                  ) : (
                    polys.map((poly) => (
                      <tr key={poly.id} className="border-b hover:bg-slate-50">
                        <td className="p-4 font-bold text-slate-700">{poly.name}</td>
                        <td className="p-4 text-slate-500">{poly.description || "-"}</td>
                        <td className="p-4 text-center">
                          <button onClick={() => handleDeletePoly(poly.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
