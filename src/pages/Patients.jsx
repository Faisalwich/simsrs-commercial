import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Trash2, UserPlus, FileText, ArrowLeft, Stethoscope, MapPin, Activity, Edit3, Save, X, RotateCcw } from "lucide-react";

export default function Patients() {
  const [viewMode, setViewMode] = useState("list");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  // DATA MASTER
  const [doctorsList, setDoctorsList] = useState([]);
  const [polyList, setPolyList] = useState([]);

  const [formData, setFormData] = useState({ name: "", address: "", status: "Rawat Jalan" });

  // Form Rekam Medis
  const [recordForm, setRecordForm] = useState({ poli: "", complaint: "", diagnosis: "", treatment: "", doctor_name: "" });

  // STATE BARU: EDIT REKAM MEDIS
  const [editingRecordId, setEditingRecordId] = useState(null); // ID record yg sedang diedit

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchPatients();
    fetchMasterData();
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("patients").select("*").order("created_at", { ascending: false });
    if (!error) setPatients(data);
    setLoading(false);
  };

  const fetchMasterData = async () => {
    const { data: docData } = await supabase.from("doctors").select("*").eq("status", "Aktif").order("name", { ascending: true });
    if (docData) {
      setDoctorsList(docData);
      if (docData.length > 0) setRecordForm((prev) => ({ ...prev, doctor_name: docData[0].name }));
    }
    const { data: polyData } = await supabase.from("polyclinics").select("*").order("name", { ascending: true });
    if (polyData && polyData.length > 0) {
      setPolyList(polyData);
      setRecordForm((prev) => ({ ...prev, poli: polyData[0].name }));
    } else {
      setPolyList([{ name: "Poli Umum" }, { name: "IGD" }]);
    }
  };

  const generateRMNumber = async () => {
    const { data, error } = await supabase.from("patients").select("rm_number").order("id", { ascending: false }).limit(1);
    if (error || !data || data.length === 0) return "RM-001";
    const lastRM = data[0].rm_number;
    const lastNumber = parseInt(lastRM.replace("RM-", "")) || 0;
    const nextRM = `RM-${String(lastNumber + 1).padStart(3, "0")}`;
    return nextRM;
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    if (!formData.name) return alert("Nama Wajib diisi!");
    const newRM = await generateRMNumber();
    const finalData = { rm_number: newRM, name: formData.name, address: formData.address, status: formData.status };
    const { error } = await supabase.from("patients").insert([finalData]);
    if (!error) {
      alert(`Pasien Terdaftar! No RM: ${newRM}`);
      setFormData({ name: "", address: "", status: "Rawat Jalan" });
      fetchPatients();
    } else {
      alert("Gagal: " + error.message);
    }
  };

  const handleDeletePatient = async (id) => {
    if (confirm("Hapus pasien beserta riwayatnya?")) {
      await supabase.from("medical_records").delete().eq("patient_id", id);
      await supabase.from("patients").delete().eq("id", id);
      fetchPatients();
    }
  };

  const openPatientDetail = async (patient) => {
    setSelectedPatient(patient);
    setEditForm(patient);
    setIsEditingProfile(false);
    setViewMode("detail");
    fetchRecords(patient.id);
  };

  const fetchRecords = async (patientId) => {
    const { data } = await supabase.from("medical_records").select("*").eq("patient_id", patientId).order("created_at", { ascending: false });
    setMedicalRecords(data || []);
  };

  const handleUpdateProfile = async () => {
    const { error } = await supabase.from("patients").update({ name: editForm.name, address: editForm.address, status: editForm.status }).eq("id", selectedPatient.id);
    if (!error) {
      alert("Update Berhasil!");
      setSelectedPatient(editForm);
      setIsEditingProfile(false);
      fetchPatients();
    }
  };

  // --- LOGIKA BARU: SIMPAN / UPDATE REKAM MEDIS ---
  const handleSaveRecord = async (e) => {
    e.preventDefault();
    if (!recordForm.doctor_name) return alert("Mohon pilih dokter!");

    const selectedPoli = recordForm.poli || (polyList.length > 0 ? polyList[0].name : "Umum");
    const recordData = {
      patient_id: selectedPatient.id,
      doctor: recordForm.doctor_name,
      poli: selectedPoli,
      complaint: recordForm.complaint,
      diagnosis: recordForm.diagnosis,
      treatment: recordForm.treatment,
    };

    if (editingRecordId) {
      // MODE UPDATE
      const { error } = await supabase.from("medical_records").update(recordData).eq("id", editingRecordId);
      if (!error) {
        alert("Rekam medis diperbarui!");
        cancelEditRecord();
        fetchRecords(selectedPatient.id);
      } else {
        alert("Gagal update: " + error.message);
      }
    } else {
      // MODE INSERT BARU
      const { error } = await supabase.from("medical_records").insert([recordData]);
      if (!error) {
        alert("Rekam medis tersimpan!");
        // Reset form (kecuali dokter/poli biar cepat)
        setRecordForm((prev) => ({ ...prev, complaint: "", diagnosis: "", treatment: "" }));
        fetchRecords(selectedPatient.id);
      } else {
        alert("Gagal: " + error.message);
      }
    }
  };

  // Persiapan Edit
  const handleEditRecord = (rec) => {
    setRecordForm({
      poli: rec.poli,
      doctor_name: rec.doctor,
      complaint: rec.complaint,
      diagnosis: rec.diagnosis,
      treatment: rec.treatment,
    });
    setEditingRecordId(rec.id);
    // Scroll ke form
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Batal Edit
  const cancelEditRecord = () => {
    setEditingRecordId(null);
    setRecordForm((prev) => ({ ...prev, complaint: "", diagnosis: "", treatment: "" }));
  };

  // Hapus Record Spesifik
  const handleDeleteRecord = async (id) => {
    if (confirm("Hapus satu riwayat pemeriksaan ini?")) {
      const { error } = await supabase.from("medical_records").delete().eq("id", id);
      if (!error) fetchRecords(selectedPatient.id);
    }
  };

  if (viewMode === "detail" && selectedPatient) {
    return (
      <div className="p-8 font-sans">
        <button onClick={() => setViewMode("list")} className="mb-4 flex items-center text-slate-500 hover:text-cyan-600 font-medium">
          <ArrowLeft size={20} className="mr-1" /> Kembali ke Daftar
        </button>

        {/* Header Profil Pasien */}
        <div className={`p-6 rounded-xl shadow-sm border-l-4 mb-6 transition-all ${isEditingProfile ? "bg-yellow-50 border-yellow-400" : "bg-white border-cyan-500"}`}>
          {isEditingProfile ? (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-yellow-700 flex items-center gap-2">
                  <Edit3 size={20} /> Edit Data Pasien
                </h3>
                <button onClick={() => setIsEditingProfile(false)} className="p-2 text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500">Nama</label>
                  <input className="w-full border p-2 rounded bg-white" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500">Alamat</label>
                  <input className="w-full border p-2 rounded bg-white" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500">Status</label>
                  <select className="w-full border p-2 rounded bg-white" value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                    <option>Rawat Jalan</option>
                    <option>Rawat Inap</option>
                    <option>IGD</option>
                  </select>
                </div>
                <button onClick={handleUpdateProfile} className="bg-cyan-600 text-white font-bold py-2 px-4 rounded hover:bg-cyan-700 md:col-span-3">
                  Simpan Perubahan
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-slate-800">{selectedPatient.name}</h2>
                  <button onClick={() => setIsEditingProfile(true)} className="text-slate-400 hover:text-cyan-600">
                    <Edit3 size={16} />
                  </button>
                </div>
                <p className="text-slate-500 font-mono text-sm mb-2">No RM: {selectedPatient.rm_number}</p>
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <MapPin size={14} /> {selectedPatient.address || "-"}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full font-bold text-sm ${selectedPatient.status === "Rawat Inap" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                {selectedPatient.status}
              </span>
            </div>
          )}
        </div>

        {/* Grid Input & History */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className={`bg-white p-6 rounded-xl shadow-sm border ${editingRecordId ? "border-yellow-400 ring-2 ring-yellow-100" : "border-slate-100"}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg flex items-center gap-2 text-cyan-700">
                  {editingRecordId ? <Edit3 size={20} className="text-yellow-600" /> : <Stethoscope size={20} />}
                  {editingRecordId ? "Edit Diagnosa" : "Periksa Baru"}
                </h3>
                {editingRecordId && (
                  <button onClick={cancelEditRecord} className="text-xs bg-slate-200 px-2 py-1 rounded hover:bg-slate-300">
                    Batal Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveRecord} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500">Dokter Pemeriksa</label>
                  <select
                    className="w-full border p-2 rounded bg-cyan-50 border-cyan-200 text-cyan-900 font-medium focus:outline-cyan-500"
                    value={recordForm.doctor_name}
                    onChange={(e) => setRecordForm({ ...recordForm, doctor_name: e.target.value })}
                  >
                    <option value="">-- Pilih Dokter --</option>
                    {doctorsList.map((doc) => (
                      <option key={doc.id} value={doc.name}>
                        {doc.name} ({doc.specialist})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500">Poli / Unit Layanan</label>
                  <select className="w-full border p-2 rounded" value={recordForm.poli} onChange={(e) => setRecordForm({ ...recordForm, poli: e.target.value })}>
                    {polyList.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  className="w-full border p-2 rounded"
                  rows="2"
                  placeholder="Keluhan..."
                  value={recordForm.complaint}
                  onChange={(e) => setRecordForm({ ...recordForm, complaint: e.target.value })}
                ></textarea>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  placeholder="Diagnosa"
                  value={recordForm.diagnosis}
                  onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                />
                <textarea
                  className="w-full border p-2 rounded"
                  rows="2"
                  placeholder="Tindakan..."
                  value={recordForm.treatment}
                  onChange={(e) => setRecordForm({ ...recordForm, treatment: e.target.value })}
                ></textarea>

                <button
                  className={`w-full text-white font-bold py-2 rounded flex justify-center items-center gap-2 ${
                    editingRecordId ? "bg-yellow-500 hover:bg-yellow-600" : "bg-cyan-600 hover:bg-cyan-700"
                  }`}
                >
                  {editingRecordId ? <Save size={18} /> : <FileText size={18} />}
                  {editingRecordId ? "Update Rekam Medis" : "Simpan Rekam Medis"}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-bold text-lg mb-4 text-slate-700">Riwayat Kunjungan ({medicalRecords.length})</h3>
            <div className="space-y-4">
              {medicalRecords.length === 0 ? (
                <p className="text-slate-400 italic">Belum ada riwayat.</p>
              ) : (
                medicalRecords.map((rec) => (
                  <div key={rec.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition group">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded uppercase mr-2">{rec.poli}</span>
                        <span className="text-xs text-slate-400">{new Date(rec.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white bg-cyan-500 px-2 py-1 rounded flex items-center gap-1">
                          <Stethoscope size={12} /> {rec.doctor}
                        </span>

                        {/* TOMBOL AKSI (Muncul saat hover) */}
                        <div className="flex gap-1 pl-2 border-l ml-2">
                          <button onClick={() => handleEditRecord(rec)} title="Edit Diagnosa" className="p-1 text-slate-400 hover:text-yellow-500 hover:bg-yellow-50 rounded">
                            <Edit3 size={14} />
                          </button>
                          <button onClick={() => handleDeleteRecord(rec.id)} title="Hapus Riwayat" className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                      <div className="bg-rose-50 p-3 rounded-lg">
                        <p className="font-semibold">{rec.diagnosis}</p>
                        <p className="text-sm">"{rec.complaint}"</p>
                      </div>
                      <div className="bg-emerald-50 p-3 rounded-lg">
                        <p className="text-sm">{rec.treatment}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tampilan List (Sama Saja)
  return (
    <div className="p-8 font-sans text-slate-800">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <UserPlus className="text-cyan-600" /> Data Pasien
      </h2>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
        <h3 className="font-bold text-lg mb-4 text-slate-600">Registrasi Pasien (Auto Number)</h3>
        <form onSubmit={handleCreatePatient} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Nama Lengkap"
            className="border p-2 rounded md:col-span-2 focus:outline-cyan-500"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <div className="relative">
            <Activity size={16} className="absolute left-3 top-3 text-slate-400" />
            <select className="w-full border p-2 pl-9 rounded focus:outline-cyan-500 bg-white" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
              <option value="Rawat Jalan">Rawat Jalan</option>
              <option value="Rawat Inap">Rawat Inap</option>
              <option value="IGD">IGD</option>
            </select>
          </div>
          <div className="relative md:col-span-3">
            <MapPin size={16} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Alamat Lengkap"
              className="w-full border p-2 pl-9 rounded focus:outline-cyan-500"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>
          <button className="bg-cyan-600 text-white font-bold py-2 rounded hover:bg-cyan-700 transition h-full flex items-center justify-center gap-2">
            <Save size={18} /> Simpan
          </button>
        </form>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
            <tr>
              <th className="p-4">No RM</th>
              <th className="p-4">Pasien</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 border-b">
                <td className="p-4 font-mono font-bold text-cyan-700">{item.rm_number}</td>
                <td className="p-4">
                  <div className="font-bold">{item.name}</div>
                  <div className="text-xs text-slate-500">{item.address || "-"}</div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${item.status === "Rawat Inap" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>{item.status}</span>
                </td>
                <td className="p-4 text-center flex justify-center gap-2">
                  <button onClick={() => openPatientDetail(item)} className="bg-cyan-50 text-cyan-600 px-3 py-1 rounded font-bold text-xs flex items-center gap-1">
                    <FileText size={14} /> Detail
                  </button>
                  <button onClick={() => handleDeletePatient(item.id)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-full">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
