// client/src/pages/admin/AddUser.jsx
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

const DEPARTMENTS = ["CSE", "IT", "ECE", "ME", "CE", "MBA"];

export default function AddUser() {
  const { token } = useAuth();
  const [form, setForm] = useState({
    name: "", email: "", role: "student",
    rollNumber: "", employeeId: "",
    department: "", year: "", phone: "",
  });
  const [status,  setStatus]  = useState(null); // { type: "success"|"error", msg }
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setLoading(true);

    try {
      const res  = await fetch("http://localhost:5000/api/admin/users", {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          Authorization:   `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus({ type: "error", msg: data.message });
      } else {
        setStatus({ type: "success", msg: `✓ ${data.message}` });
        setForm({
          name: "", email: "", role: "student",
          rollNumber: "", employeeId: "",
          department: "", year: "", phone: "",
        });
      }
    } catch {
      setStatus({ type: "error", msg: "Server error. Try again." });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full rounded-xl border border-slate-200 dark:border-slate-700
    bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm
    text-slate-900 dark:text-white placeholder:text-slate-400
    focus:outline-none focus:ring-2 focus:ring-indigo-500`;

  const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-8">

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Add User
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Pre-fill student or faculty data so they can self-register
        </p>

        {status && (
          <div className={`mt-4 rounded-xl px-4 py-3 text-sm border
            ${status.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20"
              : "bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20"
            }`}>
            {status.msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Role selector */}
          <div>
            <label className={labelClass}>Role</label>
            <select name="role" value={form.role} onChange={handleChange} className={inputClass}>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
            </select>
          </div>

          {/* Name + Email */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Full name *</label>
              <input name="name" required value={form.name}
                onChange={handleChange} placeholder="Rahul Sharma"
                className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Email *</label>
              <input type="email" name="email" required value={form.email}
                onChange={handleChange} placeholder="rahul@college.edu"
                className={inputClass} />
            </div>
          </div>

          {/* Department + Phone */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Department</label>
              <select name="department" value={form.department}
                onChange={handleChange} className={inputClass}>
                <option value="">Select department</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input name="phone" value={form.phone}
                onChange={handleChange} placeholder="98XXXXXXXX"
                className={inputClass} />
            </div>
          </div>

          {/* Student-only fields */}
          {form.role === "student" && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Roll number</label>
                <input name="rollNumber" value={form.rollNumber}
                  onChange={handleChange} placeholder="22CS001"
                  className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Year</label>
                <select name="year" value={form.year}
                  onChange={handleChange} className={inputClass}>
                  <option value="">Select year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>
            </div>
          )}

          {/* Faculty-only fields */}
          {form.role === "faculty" && (
            <div>
              <label className={labelClass}>Employee ID</label>
              <input name="employeeId" value={form.employeeId}
                onChange={handleChange} placeholder="FAC-001"
                className={inputClass} />
            </div>
          )}

          <button
            type="submit" disabled={loading}
            className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700
              py-2.5 text-sm font-semibold text-white transition-colors
              disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Adding…" : "Add user"}
          </button>
        </form>
      </div>
    </div>
  );
}