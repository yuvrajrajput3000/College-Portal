// src/App.jsx
import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute            from "./routes/ProtectedRoute";
import DashboardLayout           from "./layouts/DashboardLayout";
import AppNavbar                 from "./components/common/Navbar";
import Sidebar                   from "./components/sidebar/Sidebar";

// ── Auth ───────────────────────────────────────────────────────
import Home           from "./components/ui/Home";
import Login          from "./pages/auth/Login";
import Signup         from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";
import AdminLogin     from "./pages/auth/AdminLogin";
import VerifyOtp from "./pages/auth/VerifyOtp";

// ── Student ────────────────────────────────────────────────────
import StudentDashboard  from "./pages/student/Dashboard";
import StudentNotices    from "./pages/student/Notices";
import StudentResults    from "./pages/student/Results";
import StudentAttendance from "./pages/student/Attendance";
import StudentFeeStatus  from "./pages/student/FeeStatus";
import StudentProfile    from "./pages/student/Studentprofile";

// ── Faculty ────────────────────────────────────────────────────
import FacultyDashboard from "./pages/faculty/Dashboard";
import UploadResults    from "./pages/faculty/UploadResults";
import FacultyNotices   from "./pages/faculty/Notices";
import FacultyProfile   from "./pages/faculty/Profile";
import FacultyStudents  from "./pages/faculty/Students";

// ── Admin ──────────────────────────────────────────────────────
import AdminDashboard  from "./pages/admin/AdminDashboard";
import ManageStudents  from "./pages/admin/ManageStudents";
import ManageFaculty   from "./pages/admin/ManageFaculty";
import AdminNotices    from "./pages/admin/Notices";
import ReviewResults   from "./pages/admin/ReviewResults";
import AdminProfile    from "./pages/admin/adminprofile/Profile";

// ── Coming Soon placeholder ────────────────────────────────────
const ComingSoon = ({ label }) => (
  <div className="p-8 text-gray-500 text-center">{label} — Coming Soon</div>
);

// ── Layout wrapper used inside protected role groups ───────────
function RoleLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isLoggedIn, logout }            = useAuth();

  return (
    <>
      {isLoggedIn && (
        <Sidebar
          isOpen={isSidebarOpen}
          toggle={() => setIsSidebarOpen((p) => !p)}
        />
      )}
      <AppNavbar
        isOpen={isLoggedIn && isSidebarOpen}
        isLoggedIn={isLoggedIn}
        onLogout={logout}
      />
      <DashboardLayout isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen}>
        <Outlet />
      </DashboardLayout>
    </>
  );
}

// ── Public layout (no sidebar) ─────────────────────────────────
function PublicLayout() {
  const { isLoggedIn, logout } = useAuth();
  return (
    <>
      <AppNavbar isLoggedIn={isLoggedIn} onLogout={logout} />
      <Outlet />
    </>
  );
}

function AppRoutes() {
  const { isLoggedIn, user } = useAuth();

  return (
    <Routes>

      {/* ── Public ──────────────────────────────────────────── */}
      <Route element={<PublicLayout />}>
        <Route path="/"                element={<Home />} />
        <Route path="/login"           element={<Login />} />
        <Route path="/signup"          element={<Signup />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/cp-admin"        element={<AdminLogin />} />
      </Route>

      {/* ── Student ─────────────────────────────────────────── */}
      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route element={<RoleLayout />}>
          <Route path="/student/dashboard"   element={<StudentDashboard />} />
          <Route path="/student/results"     element={<StudentResults />} />
          <Route path="/student/notices"     element={<StudentNotices />} />
          <Route path="/student/attendance"  element={<StudentAttendance />} />
          <Route path="/student/fees"        element={<StudentFeeStatus />} />
          <Route path="/student/profile"     element={<StudentProfile />} />
        </Route>
      </Route>

      {/* ── Faculty ─────────────────────────────────────────── */}
      <Route element={<ProtectedRoute allowedRoles={["faculty"]} />}>
        <Route element={<RoleLayout />}>
          <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
          <Route path="/faculty/upload"    element={<UploadResults />} />
          <Route path="/faculty/notices"   element={<FacultyNotices />} />
          <Route path="/faculty/students"  element={<FacultyStudents />} />
          <Route path="/faculty/profile"   element={<FacultyProfile />} />
        </Route>
      </Route>

      {/* ── Admin ───────────────────────────────────────────── */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<RoleLayout />}>
          <Route path="/admin/dashboard"      element={<AdminDashboard />} />
          <Route path="/admin/students"       element={<ManageStudents />} />
          <Route path="/admin/faculty"        element={<ManageFaculty />} />
          <Route path="/admin/notices"        element={<AdminNotices />} />
          <Route path="/admin/review-results" element={<ReviewResults />} />
          <Route path="/admin/profile"        element={<AdminProfile />} />
        </Route>
      </Route>

      {/* ── /dashboard → redirect by role ───────────────────── */}
      <Route
        path="/dashboard"
        element={
          isLoggedIn
            ? <Navigate to={`/${user?.role}/dashboard`} replace />
            : <Navigate to="/login" replace />
        }
      />

      {/* ── 404 ─────────────────────────────────────────────── */}
      <Route
        path="*"
        element={
          <div className="min-h-screen flex flex-col items-center justify-center gap-4">
            <p className="text-6xl font-bold text-gray-300">404</p>
            <p className="text-xl font-semibold text-gray-700">Page not found</p>
            <a href="/" className="text-blue-500 hover:underline text-sm">← Go Home</a>
          </div>
        }
      />

    </Routes>
    
  );
}
export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}