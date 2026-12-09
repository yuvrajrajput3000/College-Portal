import React from "react";
import { motion } from "framer-motion";
import {
  LuCircleCheck,
  LuClock,
  LuShield,
  LuMonitorSmartphone,
  LuShieldAlert
} from "react-icons/lu";

export default function ProfileHeader({ profile, isEditing, onEditClick, notificationComponent }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-white dark:bg-[#111] border-0 rounded-none p-6 md:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] relative">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <img
              src={profile.avatar}
              alt="Avatar"
              className="w-20 h-20 rounded-[1.25rem] border-4 border-white dark:border-[#111111] bg-gray-100 dark:bg-white/[0.05] object-cover shadow-[0_0_30px_rgba(0,0,0,0.15)] dark:shadow-[0_0_30px_rgba(255,255,255,0.1)] relative z-10"
            />
            <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-emerald-500 border-2 border-white dark:border-[#111111] rounded-full z-20 flex items-center justify-center" title="Active">
              <span className="w-2 h-2 bg-white rounded-full"></span>
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-black italic tracking-tighter text-gray-900 dark:text-white flex items-center gap-3">
              {profile.name}
              {isEditing && (
                <span className="text-[9px] font-black tracking-[0.2em] text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 px-3 py-1 rounded-full uppercase not-italic">
                  Editing Profile
                </span>
              )}
            </h1>
            <p className="text-[10px] font-bold text-gray-500 dark:text-white/40 tracking-[0.2em] uppercase mt-2">
              {profile.role} · {profile.department} · ID: {profile.admin_id}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-3">
              <span className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-black tracking-[0.15em] rounded-full bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 uppercase">
                <LuCircleCheck size={12} />
                Verified Admin
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 md:mt-0 flex items-center gap-3 sticky top-4 z-50">
          {!isEditing && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onEditClick}
              className="px-6 py-3 rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02] hover:bg-gray-100 dark:hover:bg-white/[0.05] text-[10px] font-black tracking-[0.2em] text-gray-900 dark:text-white uppercase transition-colors flex items-center shadow-sm"
            >
              Edit Profile
            </motion.button>
          )}
          {notificationComponent}
        </div>
      </div>
    </motion.div>
  );
}
