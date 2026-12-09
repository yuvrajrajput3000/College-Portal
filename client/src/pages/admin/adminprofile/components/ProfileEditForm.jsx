import React from "react";
import { motion } from "framer-motion";
import { LuUser, LuBriefcase, LuSave, LuX } from "react-icons/lu";

export default function ProfileEditForm({
  profile,
  editData,
  setEditData,
  onSave,
  onCancel,
  isSaving,
  hasChanges
}) {

  const handleChange = (key, value) => {
    setEditData({ ...editData, [key]: value });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -15 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-4 flex items-center justify-between">
        <p className="text-sm font-medium text-amber-800 dark:text-amber-400">
          You are currently in edit mode. Unsaved changes will be lost if you cancel.
        </p>
        {hasChanges && (
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Personal Information Edit */}
        <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-neutral-800 rounded-none p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-400">
              <LuUser size={20} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h2>
          </div>

          <div className="space-y-4">
            {[
              { label: "Full Name", key: "name", type: "text" },
              { label: "Email Address", key: "email", type: "email" },
              { label: "Phone Number", key: "phone", type: "text" },
              { label: "Date of Birth", key: "dob", type: "date" },
              { label: "Gender", key: "gender", type: "select", options: ["Male", "Female", "Other"] },
              { label: "Address", key: "address", type: "text" },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">{f.label}</label>
                {f.type === "select" ? (
                  <select
                    value={editData[f.key] || ""}
                    onChange={e => handleChange(f.key, e.target.value)}
                    className="w-full bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 rounded-none px-3 py-2.5 text-sm shadow-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:focus:border-blue-500 transition-all appearance-none"
                  >
                    {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    type={f.type}
                    value={editData[f.key] || ""}
                    onChange={e => handleChange(f.key, e.target.value)}
                    className="w-full bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 rounded-none px-3 py-2.5 text-sm shadow-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:focus:border-blue-500 transition-all"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Work Information Edit */}
        <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-neutral-800 rounded-none p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-50 dark:bg-purple-500/10 rounded-lg text-purple-600 dark:text-purple-400">
              <LuBriefcase size={20} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Work Information</h2>
          </div>

          <div className="space-y-4">
            {[
              { label: "Department", key: "department" },
              { label: "Designation", key: "designation" },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">{f.label}</label>
                <input
                  type="text"
                  value={editData[f.key] || ""}
                  onChange={e => handleChange(f.key, e.target.value)}
                  className="w-full bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 rounded-none px-3 py-2.5 text-sm shadow-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:focus:border-blue-500 transition-all"
                />
              </div>
            ))}

            <div className="p-4 bg-gray-50 dark:bg-[#0a0a0a] rounded-none border border-gray-200 dark:border-neutral-800 shadow-sm mt-6">
              <h3 className="text-xs font-semibold text-gray-900 dark:text-white mb-3 uppercase tracking-wider">Read-Only Fields</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-500 mb-1">Admin ID</label>
                  <input
                    type="text"
                    value={profile.admin_id}
                    readOnly
                    className="w-full bg-gray-100 dark:bg-neutral-900 border border-transparent rounded-none px-3 py-2 text-sm text-gray-500 cursor-not-allowed opacity-70"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-500 mb-1">Role</label>
                  <input
                    type="text"
                    value={profile.role}
                    readOnly
                    className="w-full bg-gray-100 dark:bg-neutral-900 border border-transparent rounded-none px-3 py-2 text-sm text-gray-500 cursor-not-allowed opacity-70"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-neutral-800">
        <button
          onClick={onCancel}
          disabled={isSaving}
          className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#111] hover:bg-gray-50 dark:hover:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <LuX size={16} />
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={isSaving || !hasChanges}
          className="px-6 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 min-w-[140px] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <LuSave size={16} />
              Save Changes
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
