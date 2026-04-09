import { LogOut, Stethoscope } from "lucide-react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import AdminDashboard from "./components/admin/AdminDashboard";
import LoginForm from "./components/auth/LoginForm";
import ToastViewport from "./components/common/ToastViewport";
import DoctorDashboard from "./components/doctor/DoctorDashboard";
import ReceptionistDashboard from "./components/receptionist/ReceptionistDashboard";
import ReportsTab from "./components/reports/ReportsTab";
import { logout } from "./firebase/auth";
import { useAuthState } from "./hooks/useAuth";

export default function App() {
  const { user, loading, role } = useAuthState();

  if (loading) {
    return <div className="p-6 text-slate-700">Loading...</div>;
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-100 p-4">
        <LoginForm onLoggedIn={() => undefined} />
      </main>
    );
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-1.5 text-sm ${isActive ? "bg-blue-600 text-white" : "bg-white text-slate-700"}`;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 text-slate-700">
            <Stethoscope className="size-5 text-blue-600" />
            <h1 className="text-lg font-semibold">Clinic Management</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-slate-200 px-3 py-1.5 text-sm text-slate-700">
              Role: {role}
            </span>
            <button
              onClick={() => void logout()}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-sm text-white hover:bg-rose-700"
            >
              <LogOut className="size-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="mb-4 flex flex-wrap gap-2">
          {role === "receptionist" ? (
            <NavLink to="/reception" className={navClass}>
              Reception
            </NavLink>
          ) : null}
          {role === "doctor" ? (
            <NavLink to="/doctor" className={navClass}>
              Doctor
            </NavLink>
          ) : null}
          {role === "admin" ? (
            <NavLink to="/admin" className={navClass}>
              Admin
            </NavLink>
          ) : null}
          <NavLink to="/reports" className={navClass}>
            Reports
          </NavLink>
        </div>

        <Routes>
          <Route
            path="/"
            element={
              <Navigate
                to={role === "admin" ? "/admin" : role === "doctor" ? "/doctor" : "/reception"}
                replace
              />
            }
          />
          <Route
            path="/admin"
            element={role === "admin" ? <AdminDashboard /> : <Navigate to="/" replace />}
          />
          <Route
            path="/reception"
            element={role === "receptionist" ? <ReceptionistDashboard /> : <Navigate to="/" replace />}
          />
          <Route
            path="/doctor"
            element={role === "doctor" ? <DoctorDashboard /> : <Navigate to="/" replace />}
          />
          <Route path="/reports" element={<ReportsTab />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <ToastViewport />
    </main>
  );
}
