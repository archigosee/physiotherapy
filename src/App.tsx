import { LogOut, Stethoscope } from "lucide-react";
import { lazy, Suspense } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import LoginForm from "./components/auth/LoginForm";
import ToastViewport from "./components/common/ToastViewport";
import { logout } from "./firebase/auth";
import { isDemoMode } from "./firebase/config";
import { resetDemoData } from "./demo/demoStore";
import { useAuthState } from "./hooks/useAuth";

// Route-level code splitting: each role screen is its own chunk.
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard"));
const DoctorDashboard = lazy(() => import("./components/doctor/DoctorDashboard"));
const ReceptionistDashboard = lazy(() => import("./components/receptionist/ReceptionistDashboard"));
const ReportsTab = lazy(() => import("./components/reports/ReportsTab"));

export default function App() {
  const { user, loading, role } = useAuthState();

  if (loading) {
    return <div className="p-6 text-slate-700">Loading...</div>;
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-100 p-4">
        {isDemoMode ? (
          <p className="mx-auto max-w-md rounded-lg bg-amber-400 px-3 py-1.5 text-center text-xs font-bold tracking-wide text-amber-950">
            DEMO MODE: sample clinic data, no real patients
          </p>
        ) : null}
        <LoginForm onLoggedIn={() => undefined} />
      </main>
    );
  }

  if (role === null || role === "pending") {
    // Signed in, but no admin has given this account a role yet: show nothing from the clinic.
    return (
      <main className="min-h-screen bg-slate-100 p-4">
        <div className="mx-auto mt-16 max-w-md rounded-xl border border-slate-200 bg-white p-6 text-slate-700 shadow-sm">
          <h1 className="text-lg font-semibold">Waiting for approval</h1>
          <p className="mt-2 text-sm">
            Your account{user.email ? ` (${user.email})` : ""} exists, but an admin has to give it a role before
            you can see patients, visits or appointments.
          </p>
          {isDemoMode ? (
            <p className="mt-2 text-sm text-slate-500">
              Demo: log in as admin@demo.clinic in another tab and pick a role for this account.
            </p>
          ) : null}
          <button
            onClick={() => void logout()}
            className="mt-4 inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-sm text-white hover:bg-rose-700"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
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
            {isDemoMode ? (
              <span className="rounded-md bg-amber-400 px-2 py-0.5 text-xs font-bold tracking-wide text-amber-950">DEMO</span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {user.email ? <span className="hidden text-sm text-slate-500 sm:inline">{user.email}</span> : null}
            <span className="rounded-lg bg-slate-200 px-3 py-1.5 text-sm text-slate-700">
              Role: {role}
            </span>
            {isDemoMode ? (
              <button
                onClick={() => {
                  if (window.confirm("Reset all demo data to the original sample clinic?")) resetDemoData();
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
              >
                Reset demo data
              </button>
            ) : null}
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

        <Suspense fallback={<p className="p-6 text-sm text-slate-500">Loading…</p>}>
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
        </Suspense>
      </div>
      <ToastViewport />
    </main>
  );
}
