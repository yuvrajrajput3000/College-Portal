import React from "react";
import { motion } from "framer-motion";
import { LuUser, LuBriefcase, LuShieldCheck, LuMail, LuPhone, LuMapPin, LuCalendar, LuKey, LuMonitorSmartphone } from "react-icons/lu";

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-4 p-4 rounded-none bg-gray-50 dark:bg-[#0a0a0a] border-0 shadow-sm group hover:shadow-md transition-shadow">
    <div className="w-10 h-10 rounded-none bg-white dark:bg-[#111] flex items-center justify-center text-gray-500 dark:text-gray-400 group-hover:text-blue-500 group-hover:scale-110 transition-all shadow-sm shrink-0">
      <Icon size={18} />
    </div>
    <div className="flex-1 min-w-0 pt-0.5">
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</p>
      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{value}</p>
    </div>
  </div>
);

export default function ProfileView({ profile }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="grid grid-cols-1 xl:grid-cols-3 gap-6"
    >
      {/* Personal Information */}
      <div className="xl:col-span-2 space-y-6">
        <div className="bg-white dark:bg-[#111] border-2 border-gray-200 dark:border-neutral-700/80 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.16)] dark:hover:shadow-[0_8px_30px_rgba(0,0,0,0.6)] transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-400">
              <LuUser size={20} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoItem icon={LuUser} label="Full Name" value={profile.name} />
            <InfoItem icon={LuMail} label="Email Address" value={profile.email} />
            <InfoItem icon={LuPhone} label="Phone Number" value={profile.phone} />
            <InfoItem icon={LuUser} label="Gender" value={profile.gender} />
            <InfoItem icon={LuCalendar} label="Date of Birth" value={profile.dob} />
            <InfoItem icon={LuMapPin} label="Address" value={profile.address} />
          </div>
        </div>

        {/* Work Information */}
        <div className="bg-white dark:bg-[#111] border-0 rounded-none p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] hover:shadow-[0_4px_25px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_25px_rgba(0,0,0,0.3)] transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-50 dark:bg-purple-500/10 rounded-lg text-purple-600 dark:text-purple-400">
              <LuBriefcase size={20} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Work Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoItem icon={LuBriefcase} label="Department" value={profile.department} />
            <InfoItem icon={LuBriefcase} label="Designation" value={profile.designation} />
            <InfoItem icon={LuShieldCheck} label="Role" value={profile.role} />
            <InfoItem icon={LuUser} label="Admin ID" value={profile.admin_id} />
          </div>
        </div>
      </div>

      {/* Security Summary (Right Column) */}
      <div className="space-y-6">
        <div className="bg-white dark:bg-[#111] border-0 rounded-none p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] hover:shadow-[0_4px_25px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_25px_rgba(0,0,0,0.3)] transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg text-emerald-600 dark:text-emerald-400">
              <LuShieldCheck size={20} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Security</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0a0a0a] rounded-xl border border-gray-100 dark:border-neutral-800/80">
              <div className="flex items-center gap-3">
                <LuKey className="text-gray-400" size={18} />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Password</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Last changed 3 months ago</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0a0a0a] rounded-xl border border-gray-100 dark:border-neutral-800/80">
              <div className="flex items-center gap-3">
                <LuShieldCheck className="text-emerald-500" size={18} />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Two-Factor Auth</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium">Enabled</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0a0a0a] rounded-xl border border-gray-100 dark:border-neutral-800/80">
              <div className="flex items-center gap-3">
                <LuMonitorSmartphone className="text-blue-500" size={18} />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Active Sessions</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">2 devices connected</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
