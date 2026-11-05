# CLAUDE.md: Clinic Management System (physiotherapy)

## 1. What it is
- Clinic workflow app: receptionist registers/checks in patients and books appointments; doctor works a real-time queue; admin manages roles and sees activity; everyone sees reports.
- Demo MVP goal: runs with NO Firebase keys (demo mode: localStorage store, seeded patients/queue, one-click demo logins per role, real-time sync across tabs), build passes, deployed on Vercel.

## 2. Stack
- React 19 + Vite 8 + TypeScript 6 + Tailwind 4 (@tailwindcss/vite), react-router-dom 7, lucide-react.
- Firebase 12: Auth (email/password) + Firestore (onSnapshot for real-time). npm (package-lock.json).

## 3. Commands (Windows, Git Bash)
- Install: `npm install`
- Dev: `npm run dev` (http://localhost:5173)
- Build: `npm run build` (tsc + vite build -> dist/)
- Demo deploy: `vercel --prod --yes` -> https://clinic-flow-demo-ecru.vercel.app (Vercel project clinic-flow-demo; Git integration disconnected; no env vars = demo mode)
- Real deploy: push to main -> GitHub Actions Firebase Hosting (project physiotherapy-70a30), or `firebase deploy --only hosting`

## 4. Key paths
- `src/App.tsx`: header, role nav, routes (/reception, /doctor, /admin, /reports)
- `src/firebase/config.ts`: Firebase init + `isDemoMode` (no API key or VITE_DEMO_MODE=true)
- `src/firebase/auth.ts`: login/register/logout/ensureUserProfile/getUserRole (demo branch -> src/demo)
- `src/hooks/useAuth.ts`: `useAuthState()` -> { user, loading, role }
- `src/services/clinicService.ts`: selector; re-exports firebase or demo implementation (same API)
- `src/services/firebaseClinicService.ts`: Firestore implementation
- `src/services/demoClinicService.ts`: demo implementation over `src/demo/demoStore.ts`
- `src/demo/`: demo store (localStorage + seed + listeners), demo auth/users
- `src/components/{receptionist,doctor,admin,reports,auth,common}/`: role screens
- `src/types/index.ts`: AppUser, Patient, Visit, Appointment, ActivityLog, SeenPatientRecord
- `firestore.rules`, `firestore.indexes.json`, `firebase.json`: Firebase config
- `OPERATOR_GUIDE.md`, `CLIENT_HANDOFF.md`: existing docs for the clinic client

## 5. Architecture / data
- Collections: users{uid,email,role}, patients{name,phone,cardId,createdAt}, visits{patientId,patientName,status waiting|in-consultation|completed,timestamp}, appointments{patientId,patientName,date,time,notes,status}, activityLogs{actorUid,actorEmail,action,target,createdAt}.
- Service API: watchPatients/Users/RecentActivity/WaitingRoom/CompletedVisits/Appointments (callback, returns unsubscribe); createPatient, checkInPatient, updateVisitStatus, createAppointment, updateUserRole; getTodayCount/getMonthCount/getRangeCount.
- New users default to role receptionist (ensureUserProfile).

## 6. Conventions
- Components only import from `services/clinicService` and `firebase/auth`; never from firebase SDK directly.
- Toasts via `useToast()`; errors thrown as `Error(message)` from the service layer.
- Demo data lives only in `src/demo/`. Never commit `.env`; `.env.example` has placeholders.

## 7. MVP checklist
- [x] Review + CLAUDE.md
- [x] Demo mode: localStorage store + seed, demo auth with one-click role logins, DEMO badge, reset button
- [x] Receptionist flow: register patient, check in, book appointment (all tested live)
- [x] Doctor flow: queue start/complete (tested live); cross-tab sync via storage event
- [x] Admin roles + activity log; reports counts (tested live)
- [x] Build passes; README demo section
- [x] Deployed to Vercel: https://clinic-flow-demo-ecru.vercel.app
- [x] Portfolio updated (new entry id clinic-management) — project DONE 2026-11-05

## 8. Gotchas
- Firebase Hosting CI deploys on every push to main (uses repo secrets); keep real mode working. Passed after demo-mode commit.
- Demo "Seen At" in reports = visit check-in timestamp (same as Firestore mode; visits have no completedAt).
- `src/firebase/config.ts` exports null `auth`/`db` in demo mode; Firestore refs in firebaseClinicService are lazy (`xRefFn()`) so nothing touches them.
- `vercel.json` rewrites all paths to index.html (SPA routes).
- `npm install` rewrites package-lock.json on this machine; don't commit that diff (CI had a lockfile mismatch before).
- `.firebase/hosting.*.cache` is committed (from earlier manual deploys).

## 9. Last updated
- 2026-11-05: first review, CLAUDE.md; demo mode (localStorage store, demo auth, role logins); deployed to Vercel; portfolio entry; DONE.
