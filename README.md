# Clinic Flow: clinic management for a physiotherapy practice

A front-desk-to-doctor workflow app built for a physiotherapy clinic in Addis Ababa. Reception
registers and checks in patients, doctors work a live waiting-room queue, and admins manage staff
roles and see an audit log of who did what.

**Live demo:** [clinic-flow-demo-ecru.vercel.app](https://clinic-flow-demo-ecru.vercel.app)
(fictional patients, one-click logins for each role)

<!-- Screenshots: add docs/screenshots/queue.png, reception.png, reports.png -->

## What it does

- **Three roles, three screens.** Receptionist: register, check in, book appointments. Doctor: the
  live queue, visit notes and follow-ups. Admin: staff roles and an activity log.
- **Live queue.** Firestore listeners keep every screen in step, so a patient checked in at the desk
  shows up on the doctor's screen at once. In demo mode two browser tabs sync the same way.
- **Reports.** Daily, monthly and date-range patient counts.
- **Demo mode with no keys.** With no Firebase config the app runs entirely in the browser on a
  seeded sample clinic (8 fictional patients), so anyone can try it in a minute.

## How it's built

React, Vite and TypeScript, Tailwind CSS, Firebase Auth (email and password) and Firestore,
deployed on Vercel. Each role's access is enforced in `firestore.rules`, not only hidden in the UI.

## Run it

```bash
npm install
npm run dev          # demo mode, no .env needed
```

To use a real Firebase project, copy `.env.example` to `.env` and fill in the `VITE_FIREBASE_*` values.

Demo logins: `reception@demo.clinic`, `doctor@demo.clinic`, `admin@demo.clinic` (password `demo1234`).

## What I'd do next

- Offline check-in that syncs when the connection comes back
- Amharic interface
- SMS appointment reminders
