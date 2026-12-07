import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import { updateUserRole, watchRecentActivity, watchUsers } from "../../services/clinicService";
import type { ActivityLog, AppUser, UserRole } from "../../types";

export default function AdminDashboard() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [savingUid, setSavingUid] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => watchUsers(setUsers), []);
  useEffect(() => watchRecentActivity(setLogs), []);

  const handleRoleChange = async (uid: string, role: UserRole) => {
    try {
      setSavingUid(uid);
      await updateUserRole(uid, role);
      showToast("User role updated.", "success");
    } catch {
      showToast("Could not update role.", "error");
    } finally {
      setSavingUid(null);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
          <ShieldCheck className="size-4" />
          User Role Management
        </h2>
        <div className="space-y-2">
          {users.map((user) => (
            <div
              key={user.uid}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <p className="text-sm text-slate-700">{user.email}</p>
              <select
                value={user.role}
                disabled={savingUid === user.uid}
                onChange={(event) =>
                  void handleRoleChange(user.uid, event.target.value as UserRole)
                }
                className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
              >
                <option value="pending">Pending approval</option>
                <option value="receptionist">Receptionist</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-700">Recent Activity</h2>
        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
            >
              <p className="font-medium">{log.action}</p>
              <p className="text-xs text-slate-500">
                {log.actorEmail} - {log.target}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
