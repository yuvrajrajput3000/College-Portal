import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { motion } from "framer-motion";
import {
  LuBookOpen as Chalkboard,
  LuSearch as Search,
  LuPlus as Plus,
  LuX as X,
  LuTrash2 as Trash2,
  LuCircleCheck as CheckCircle,
  LuCircleAlert as AlertCircle,
  LuLoaderCircle as Loader2
} from "react-icons/lu";

export default function ManageFaculty() {
  const [faculty,     setFaculty]   = useState([]);
  const [loading,     setLoading]   = useState(true);
  const [search,      setSearch]    = useState("");
  const [showForm,    setShowForm]  = useState(false);
  const [deleting,    setDeleting]  = useState(null);
  const [verifying,   setVerifying] = useState(null);
  const [form,        setForm]      = useState({
    name: "", email: "", faculty_id: "", department: "", designation: "",
  });
  const [formError,   setFormError]   = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting,  setSubmitting]  = useState(false);

  const { token } = useAuth();

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // ── Fetch Faculty ─────────────────────────────────────────────
  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const res  = await fetch("/api/admin/users?role=faculty", { headers });
      const data = await res.json();
      if (data.success) setFaculty(data.data.users);
    } catch (err) {
      console.error("Fetch faculty error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFaculty(); }, []);

  // ── Add Faculty ───────────────────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    setFormError(""); setFormSuccess(""); setSubmitting(true);

    try {
      const res  = await fetch("/api/admin/users", {
        method: "POST",
        headers,
        body: JSON.stringify({ ...form, role: "faculty" }),
      });
      const data = await res.json();

      if (!res.ok) return setFormError(data.message || "Something went wrong.");

      setFormSuccess("Faculty added successfully!");
      setForm({ name: "", email: "", faculty_id: "", department: "", designation: "" });
      fetchFaculty();
      setTimeout(() => { setShowForm(false); setFormSuccess(""); }, 1500);
    } catch {
      setFormError("Server se connect nahi ho paya.");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Verify Faculty ────────────────────────────────────────────
  const handleVerify = async (id) => {
    if (!window.confirm("Verify this faculty member?")) return;
    setVerifying(id);
    try {
      const res  = await fetch(`/api/admin/users/${id}/verify`, {
        method: "PATCH",
        headers,
      });
      const data = await res.json();

      if (data.success) {
        setFaculty((prev) =>
          prev.map((f) => f.id === id ? { ...f, is_verified: 1 } : f)
        );
      } else {
        alert(data.message || "Verify failed.");
      }
    } catch {
      alert("Server error. Try again.");
    } finally {
      setVerifying(null);
    }
  };

  // ── Delete Faculty ────────────────────────────────────────────
  const handleDelete = async (facultyItem) => {
    if (!window.confirm(`Delete ${facultyItem.name}?`)) return;
    setDeleting(facultyItem.faculty_id);

    try {
      let url;

      if (facultyItem.status === "pending") {
        url = `/api/admin/users/null?role=faculty&institution_id=${facultyItem.institution_id}`;
      } else {
        url = `/api/admin/users/${facultyItem.id}`;
      }

      const res  = await fetch(url, { method: "DELETE", headers });
      const data = await res.json();

      if (data.success) {
        setFaculty((prev) => prev.filter((f) => f.faculty_id !== facultyItem.faculty_id));
      } else {
        alert(data.message || "Delete failed.");
      }
    } catch {
      alert("Delete failed.");
    } finally {
      setDeleting(null);
    }
  };

  // ── Filter ────────────────────────────────────────────────────
  const filtered = faculty.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.email.toLowerCase().includes(search.toLowerCase()) ||
    (f.department || "").toLowerCase().includes(search.toLowerCase()) ||
    (f.faculty_id || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans overflow-y-auto px-4 pt-28 pb-20 lg:px-10">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent pointer-events-none blur-2xl" />

      <div className="max-w-[1400px] mx-auto space-y-12 relative z-10">
        
        {/* ── HEADER ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 dark:border-neutral-800/60 pb-8"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-gray-900 dark:bg-white rounded-[1.25rem] flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.1)] dark:shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              <Chalkboard size={24} className="text-white dark:text-black" />
            </div>
            <div>
              <h1 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white flex items-center gap-2">
                Manage Faculty <span className="text-gray-400 dark:text-white/40 font-medium tracking-normal text-xl">/ Administration</span>
              </h1>
              <p className="text-[9px] font-bold text-gray-500 dark:text-white/40 tracking-[0.25em] uppercase mt-1">
                Total: {faculty.length} · Verified: {faculty.filter(f => f.is_verified).length} · Pending: {faculty.filter(f => !f.is_verified).length}
              </p>
            </div>
          </div>

          <div className="mt-6 md:mt-0">
            <button
              onClick={() => { setShowForm((p) => !p); setFormError(""); setFormSuccess(""); }}
              className="px-6 py-3 rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02] hover:bg-gray-100 dark:hover:bg-white/[0.05] text-[10px] font-black tracking-[0.2em] text-gray-900 dark:text-white uppercase transition-colors flex items-center gap-2"
            >
              {showForm ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Add Faculty</>}
            </button>
          </div>
        </motion.div>

        {/* ── Add Form ── */}
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            onSubmit={handleAdd}
            className="border-t border-gray-200 dark:border-neutral-800/60 pt-8 space-y-6"
          >
            <div className="flex items-center gap-3 px-2">
              <div className="w-8 h-8 rounded-full border border-gray-200 dark:border-white/10 flex items-center justify-center bg-gray-50 dark:bg-white/[0.02]">
                <Plus size={14} className="text-gray-600 dark:text-white/60" />
              </div>
              <h3 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white">Add New Faculty</h3>
            </div>

            {formError && (
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.1em] text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-4 py-3 rounded-lg uppercase">
                <AlertCircle size={14} /> {formError}
              </div>
            )}
            {formSuccess && (
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.1em] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-4 py-3 rounded-lg uppercase">
                <CheckCircle size={14} /> {formSuccess}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: "Full Name",   name: "name",        placeholder: "Dr. Ramesh Kumar",    type: "text",  required: true  },
                { label: "Email",       name: "email",       placeholder: "faculty@college.com", type: "email", required: true  },
                { label: "Faculty ID",  name: "faculty_id",  placeholder: "FAC2024001",          type: "text",  required: true  },
                { label: "Department",  name: "department",  placeholder: "Computer Science",    type: "text",  required: false },
                { label: "Designation", name: "designation", placeholder: "Assistant Professor", type: "text",  required: false },
              ].map((field) => (
                <div key={field.name} className="space-y-2">
                  <label className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-white/40 uppercase ml-1">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type={field.type}
                    value={form[field.name]}
                    onChange={(e) => setForm((p) => ({ ...p, [field.name]: e.target.value }))}
                    placeholder={field.placeholder}
                    required={field.required}
                    className="w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/20 focus:outline-none focus:border-gray-400 dark:focus:border-white/30 transition-colors"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3 bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black tracking-[0.2em] uppercase rounded-full hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {submitting ? <><Loader2 size={14} className="animate-spin" /> Adding...</> : "Add Faculty"}
            </button>
          </motion.form>
        )}

        {/* ── Search & Filter ── */}
        <div className="border-t border-gray-200 dark:border-neutral-800/60 pt-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400 dark:text-white/30" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="SEARCH BY NAME, EMAIL, FACULTY ID OR DEPARTMENT..."
              className="w-full bg-transparent border border-gray-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-4 text-[11px] font-bold tracking-[0.1em] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/20 focus:outline-none focus:border-gray-400 dark:focus:border-white/30 transition-colors uppercase"
            />
          </div>
        </div>

        {/* ── Faculty List ── */}
        <div className="border-t border-gray-200 dark:border-neutral-800/60 pt-4">
          {loading ? (
             <div className="py-20 flex justify-center">
               <Loader2 size={32} className="text-gray-400 dark:text-white/20 animate-spin" />
             </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-[10px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase mb-4">No faculty found</p>
              <button
                onClick={() => setShowForm(true)}
                className="text-[10px] font-bold tracking-[0.2em] text-gray-900 dark:text-white uppercase hover:opacity-70 transition-opacity"
              >
                + ADD FIRST FACULTY
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {/* Header row (hidden on mobile, visible on lg) */}
              <div className="hidden lg:grid grid-cols-[2fr_1fr_1fr_1.5fr_1fr_1.5fr] gap-4 px-4 pb-2 border-b border-gray-100 dark:border-white/5">
                <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Faculty</span>
                <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Faculty ID</span>
                <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Department</span>
                <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Designation</span>
                <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Status</span>
                <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase text-right">Actions</span>
              </div>

              <div className="divide-y divide-gray-100 dark:divide-neutral-800/40">
                {filtered.map((f, i) => (
                  <motion.div
                    key={f.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex flex-col lg:grid lg:grid-cols-[2fr_1fr_1fr_1.5fr_1fr_1.5fr] lg:items-center gap-4 py-5 px-4 group hover:bg-gray-50/50 dark:hover:bg-white/[0.01] transition-colors rounded-xl"
                  >
                    {/* Name & Email */}
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/[0.05] border border-gray-200 dark:border-white/[0.08] flex items-center justify-center text-[12px] font-black text-gray-600 dark:text-white/60 flex-shrink-0">
                        {(f.name || "F").charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-gray-900 dark:text-white/90 truncate">{f.name}</p>
                        <p className="text-[9px] font-bold tracking-[0.1em] text-gray-400 dark:text-white/40 uppercase truncate mt-0.5">{f.email}</p>
                      </div>
                    </div>

                    {/* ID */}
                    <div className="lg:block flex items-center justify-between">
                      <span className="lg:hidden text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">ID</span>
                      <p className="text-[11px] font-bold tracking-[0.1em] text-gray-600 dark:text-white/60 uppercase">{f.faculty_id || "—"}</p>
                    </div>

                    {/* Department */}
                    <div className="lg:block flex items-center justify-between">
                      <span className="lg:hidden text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Department</span>
                      <p className="text-[11px] font-bold tracking-[0.1em] text-gray-600 dark:text-white/60 uppercase">{f.department || "—"}</p>
                    </div>

                    {/* Designation */}
                    <div className="lg:block flex items-center justify-between">
                      <span className="lg:hidden text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Designation</span>
                      <p className="text-[11px] font-bold tracking-[0.1em] text-gray-600 dark:text-white/60 uppercase">{f.designation || "—"}</p>
                    </div>

                    {/* Status */}
                    <div className="lg:block flex items-center justify-between">
                      <span className="lg:hidden text-[9px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase">Status</span>
                      <span className={`px-2.5 py-1 rounded-full text-[8px] font-black tracking-[0.15em] uppercase inline-block
                        ${f.is_verified
                          ? "bg-gray-100 text-gray-500 dark:bg-white/[0.04] dark:text-white/30"
                          : "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
                        }`}>
                        {f.is_verified ? "Verified" : "Pending"}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 mt-4 lg:mt-0">
                      {!f.is_verified && f.id && (
                        <button
                          onClick={() => handleVerify(f.id)}
                          disabled={verifying === f.id}
                          className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-white/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors text-[9px] font-black tracking-[0.15em] uppercase disabled:opacity-50 flex items-center gap-1.5"
                        >
                          {verifying === f.id ? <><Loader2 size={10} className="animate-spin" /> Verifying...</> : <><CheckCircle size={10} /> Verify</>}
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleDelete(f)}
                        disabled={deleting === f.faculty_id}
                        className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-white/10 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-[9px] font-black tracking-[0.15em] uppercase disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {deleting === f.faculty_id ? <><Loader2 size={10} className="animate-spin" /> Deleting...</> : <><Trash2 size={10} /> Delete</>}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── SYSTEM STATUS FOOTER ── */}
        <div className="border-t border-gray-100 dark:border-white/[0.05] pt-12 pb-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]" />
              <p className="text-[9px] font-black tracking-[0.25em] text-gray-500 dark:text-white/30 uppercase">
                Faculty Management: Active
              </p>
            </div>

            <div className="flex items-center gap-8 text-[9px] font-black tracking-[0.2em] text-gray-400 dark:text-white/20 uppercase">
              <span>Showing {filtered.length} of {faculty.length}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}