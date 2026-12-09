import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LuUser,
  LuShield,
  LuActivity,
  LuBell,
  LuCircleCheck,
  LuCircleAlert,
  LuInfo,
  LuTrash2
} from "react-icons/lu";

import adminAvatar1 from "../../../assets/image_52547d9f.png";
import adminAvatar2 from "../../../assets/image_bd4bc72.png";
import adminAvatar3 from "../../../assets/image_e7f800e6.png";
import adminAvatar4 from "../../../assets/image_f4ec92b0.png";

import ProfileHeader from "./components/ProfileHeader";
import ProfileView from "./components/ProfileView";
import ProfileEditForm from "./components/ProfileEditForm";

export default function AdminProfile() {
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  
  const [profile, setProfile] = useState({
    name: "Yuvraj Singh",
    email: "admin@college.edu",
    phone: "+91 9876543210",
    gender: "Male",
    dob: "1998-05-15",
    address: "Tech Park, Block B, New Delhi",
    department: "System Administration",
    designation: "Chief Administrator",
    admin_id: "ADM-998822",
    role: "Super Admin",
    avatar: adminAvatar1
  });

  const [activities] = useState([
    { id: 1, type: "user_verified", title: "User Verified", desc: "Verified student profile STU-2023", operator: "Yuvraj Singh", time: "10 mins ago" },
    { id: 2, type: "faculty_added", title: "Faculty Added", desc: "Added Dr. Sharma to CS Dept", operator: "Yuvraj Singh", time: "2 hours ago" },
    { id: 3, type: "notice_published", title: "Notice Published", desc: "Published End Sem Schedule", operator: "Yuvraj Singh", time: "1 day ago" },
    { id: 4, type: "result_approved", title: "Result Approved", desc: "Approved Batch #44 results", operator: "Yuvraj Singh", time: "2 days ago" },
    { id: 5, type: "student_registered", title: "Student Registered", desc: "Approved new registration", operator: "System", time: "3 days ago" },
  ]);

  const [notifications, setNotifications] = useState([
    { id: 1, type: "alert", text: "Multiple failed login attempts detected.", unread: true },
    { id: 2, type: "success", text: "Database backup completed successfully.", unread: true },
    { id: 3, type: "info", text: "New faculty registration pending review.", unread: false },
    { id: 4, type: "update", text: "System update scheduled for 2 AM.", unread: false },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleEditClick = () => {
    setEditData({ ...profile });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData(null);
  };

  const hasChanges = editData ? JSON.stringify(profile) !== JSON.stringify(editData) : false;

  const handleSave = (e) => {
    if (e) e.preventDefault();
    if (!editData.name || !editData.email) {
       showToast("Name and Email are required!");
       return;
    }
    setIsSaving(true);
    setTimeout(() => {
      setProfile({ ...editData });
      setIsSaving(false);
      setIsEditing(false);
      setEditData(null);
      showToast("Profile updated successfully!");
    }, 1000);
  };

  // Warn on tab switch if editing
  const handleTabSwitch = (tId) => {
    if (isEditing && hasChanges) {
      if (window.confirm("You have unsaved changes. Are you sure you want to leave?")) {
        setIsEditing(false);
        setEditData(null);
        setActiveTab(tId);
      }
    } else {
      setIsEditing(false);
      setEditData(null);
      setActiveTab(tId);
    }
  };

  // Warn on window close
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isEditing && hasChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isEditing, hasChanges]);

  const NotificationButton = (
    <div className="relative z-40">
      <button 
        onClick={() => setShowNotifications(!showNotifications)} 
        className="p-3 bg-gray-50 dark:bg-white/[0.02] hover:bg-gray-100 dark:hover:bg-white/[0.05] border border-gray-200 dark:border-white/10 rounded-full transition-colors relative"
      >
        <LuBell size={16} className="text-gray-700 dark:text-white/70" />
        {notifications.some(n => n.unread) && (
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#0b0b0b]" />
        )}
      </button>
      <AnimatePresence>
        {showNotifications && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-3 w-80 bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
          >
             <div className="px-4 py-3 border-b border-gray-200 dark:border-white/10 flex items-center justify-between bg-gray-50/50 dark:bg-white/[0.02]">
               <h3 className="font-bold text-[11px] tracking-[0.1em] uppercase text-gray-900 dark:text-white">Notifications</h3>
               <button 
                 onClick={() => setNotifications(notifications.map(n => ({...n, unread: false})))} 
                 className="text-[9px] font-bold tracking-[0.15em] text-blue-600 dark:text-blue-400 hover:opacity-70 transition-opacity uppercase"
               >
                 Mark all read
               </button>
             </div>
             <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-white/[0.05] scrollbar-hide">
               {notifications.length === 0 ? (
                 <div className="p-6 text-center text-gray-500 dark:text-white/40 text-[10px] font-bold tracking-[0.2em] uppercase">No new notifications</div>
               ) : notifications.map(n => {
                 const Icon = { success: LuCircleCheck, alert: LuCircleAlert, update: LuInfo, info: LuBell }[n.type] || LuBell;
                 const color = { 
                   success: "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20", 
                   alert: "text-red-500 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20", 
                   update: "text-blue-500 bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20", 
                   info: "text-gray-500 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10" 
                 }[n.type];
                 return (
                   <div key={n.id} className={`p-4 flex items-start gap-3 transition-colors ${n.unread ? "bg-blue-50/30 dark:bg-blue-900/10" : "hover:bg-gray-50 dark:hover:bg-white/[0.02]"}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${color}`}>
                         <Icon size={14} />
                      </div>
                      <div className="flex-1 mt-0.5">
                         <p className={`text-[11px] leading-relaxed ${n.unread ? "font-bold text-gray-900 dark:text-white" : "font-medium text-gray-600 dark:text-white/60"}`}>
                           {n.text}
                         </p>
                      </div>
                      <button 
                        onClick={() => setNotifications(notifications.filter(x => x.id !== n.id))} 
                        className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 p-1 transition-colors rounded"
                      >
                         <LuTrash2 size={12} />
                      </button>
                   </div>
                 );
               })}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans overflow-y-auto px-4 pt-28 pb-20 lg:px-10 selection:bg-blue-500/30">
       {/* Background patterns */}
       <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40" />
       <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent pointer-events-none blur-2xl" />

       <div className="max-w-[1400px] mx-auto space-y-12 relative z-10">
         
         <ProfileHeader 
           profile={profile} 
           isEditing={isEditing} 
           onEditClick={handleEditClick} 
           notificationComponent={NotificationButton}
         />

         <div className="flex flex-col gap-8">
            {/* Horizontal Pill Navigation */}
            <div className="flex items-center gap-3 border-b border-gray-200 dark:border-white/10 pb-4 overflow-x-auto scrollbar-hide">
               {[
                 { id: "profile", label: "General", icon: LuUser },
                 { id: "security", label: "Security", icon: LuShield },
                 { id: "activity", label: "Activity Log", icon: LuActivity },
               ].map(t => (
                 <button 
                   key={t.id} 
                   onClick={() => handleTabSwitch(t.id)}
                   className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black tracking-[0.2em] uppercase transition-colors whitespace-nowrap border ${
                     activeTab === t.id 
                      ? "bg-gray-900 text-white border-gray-900 dark:bg-white dark:text-black dark:border-white" 
                      : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100 dark:bg-white/[0.02] dark:text-white/40 dark:border-white/10 dark:hover:bg-white/[0.05]"
                   }`}
                 >
                   <t.icon size={14} />
                   {t.label}
                 </button>
               ))}
            </div>

            <div className="min-w-0">
               <AnimatePresence mode="wait">
                 
                 {activeTab === "profile" && (
                   <motion.div 
                     key={isEditing ? "edit" : "view"}
                     initial={{ opacity: 0, y: 10 }} 
                     animate={{ opacity: 1, y: 0 }} 
                     exit={{ opacity: 0, y: -10 }} 
                     transition={{ duration: 0.2 }}
                   >
                     {isEditing ? (
                       <ProfileEditForm 
                         profile={profile}
                         editData={editData}
                         setEditData={setEditData}
                         onSave={handleSave}
                         onCancel={handleCancel}
                         isSaving={isSaving}
                         hasChanges={hasChanges}
                       />
                     ) : (
                       <ProfileView profile={profile} activities={activities} />
                     )}
                   </motion.div>
                 )}

                 {activeTab === "security" && (
                   <motion.div 
                     key="security" 
                     initial={{ opacity: 0, y: 10 }} 
                     animate={{ opacity: 1, y: 0 }} 
                     exit={{ opacity: 0, y: -10 }} 
                     transition={{ duration: 0.2 }}
                     className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-2xl p-8 shadow-sm flex items-center justify-center min-h-[300px]"
                   >
                      <p className="text-[11px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase text-center">
                         Security Settings Content Here
                      </p>
                   </motion.div>
                 )}

                 {activeTab === "activity" && (
                   <motion.div 
                     key="activity" 
                     initial={{ opacity: 0, y: 10 }} 
                     animate={{ opacity: 1, y: 0 }} 
                     exit={{ opacity: 0, y: -10 }} 
                     transition={{ duration: 0.2 }}
                     className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-2xl p-8 shadow-sm flex items-center justify-center min-h-[300px]"
                   >
                      <p className="text-[11px] font-bold tracking-[0.2em] text-gray-400 dark:text-white/30 uppercase text-center">
                         Full Activity Log Content Here
                      </p>
                   </motion.div>
                 )}
               </AnimatePresence>
            </div>
         </div>

         {/* Toast Notification */}
         <AnimatePresence>
           {toastMessage && (
             <motion.div 
               initial={{ opacity: 0, y: 50, scale: 0.9 }} 
               animate={{ opacity: 1, y: 0, scale: 1 }} 
               exit={{ opacity: 0, y: 20, scale: 0.9 }} 
               className="fixed bottom-10 right-10 bg-emerald-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-[200] border border-emerald-400"
             >
               <LuCircleCheck size={18} />
               <span className="text-[11px] font-bold tracking-[0.1em] uppercase">{toastMessage}</span>
             </motion.div>
           )}
         </AnimatePresence>
       </div>
    </div>
  );
}
