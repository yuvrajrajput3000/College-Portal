export const sidebarConfig = {
  student: [
    { path: "/student/dashboard", label: "Dashboard", icon: "🏠" },
    { path: "/student/results", label: "Results", icon: "📊" },
    { path: "/student/attendance", label: "Attendance", icon: "📅" },
    { path: "/student/notices", label: "Notices", icon: "💬" },
    { path: "/student/fees", label: "Fee Status", icon: "💰" },
    { path: "/student/profile", label: "Profile", icon: "👤" },
  ],

  faculty: [
    { path: "/faculty/dashboard", label: "Dashboard", icon: "🏠" },
    { path: "/faculty/upload", label: "Upload Marks", icon: "📝" },
    { path: "/faculty/students", label: "Students", icon: "👥" },
    { path: "/faculty/notices", label: "Notices", icon: "💬" },
    { path: "/faculty/profile", label: "Profile", icon: "👤" },


  ],

  admin: [
    { path: "/admin/dashboard", label: "Dashboard", icon: "🏠" },
    { path: "/admin/students", label: "Students", icon: "👨‍🎓" }, // ← ADD
    { path: "/admin/faculty", label: "Faculty", icon: "👨‍🏫" }, // ← ADD
    { path: "/admin/notices", label: "Notices", icon: "📢" }, // ← ADD
    { path: "/admin/review-results", label: "Verify Results", icon: "📊" },
    { path: "/admin/profile", label: "Admin Profile", icon: "👤" },
  ],
};