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
- Collections: users{uid,email,role}, patients{name,phone,cardId,createdAt}, visits{patientId,patientName,status waiting|in-consultation|completed,timestamp (check-in),completedAt (set on complete)}, appointments{patientId,patientName,date,time,notes,status}, activityLogs{actorUid,actorEmail,action,target,createdAt}.
- Service API: watchPatients/Users/RecentActivity/WaitingRoom/CompletedVisits/Appointments (callback, returns unsubscribe); createPatient, checkInPatient, updateVisitStatus, createAppointment, updateUserRole; getTodayCount/getMonthCount/getRangeCount.
- New users get role `pending` (ensureUserProfile) until an admin picks their role in the Admin screen.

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
- [x] Code-split: lazy role routes + manualChunks (firebase 331 kB, react 231 kB; was one 554 kB chunk)
- [x] Visit `completedAt` (both services; Reports shows Checked In + Completed At)

## 8. Gotchas
- Security fix (branch `fix/staff-approval`, 2026-12-07): new sign-ups are `pending` and see "Waiting for approval"; firestore.rules only let receptionist/doctor/admin read patients, visits and appointments. Before this, sign-ups became receptionists and any signed-in user could read every patient. Deploy the rules (`firebase deploy --only firestore:rules`) together with the code; either half alone just blocks new sign-ups. Then check `users` for accounts nobody recognises.
- Firebase Hosting CI deploys on every push to main (uses repo secrets); keep real mode working. Passed after demo-mode commit.
- Old visits (and old demo localStorage) lack completedAt; UI falls back to check-in time. Report counts still filter on `timestamp` (existing index); switching to completedAt needs a new Firestore index.
- Vite 8 (rolldown): `build.rollupOptions.output.manualChunks` function form works (vite.config.ts).
- `src/firebase/config.ts` exports null `auth`/`db` in demo mode; Firestore refs in firebaseClinicService are lazy (`xRefFn()`) so nothing touches them.
- `vercel.json` rewrites all paths to index.html (SPA routes).
- `npm install` rewrites package-lock.json on this machine; don't commit that diff (CI had a lockfile mismatch before).
- `.firebase/hosting.*.cache` is committed (from earlier manual deploys).

## 9. Last updated
- 2026-11-05: code-splitting + visit completedAt; redeployed demo (Firebase CI on push).
