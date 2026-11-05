# Clinic Management System

Lightweight clinic workflow app for receptionist, doctor, and admin teams.

**Live demo:** https://clinic-flow-demo-ecru.vercel.app (demo mode, fictional patients)

## Demo mode

When no Firebase keys are set (`VITE_FIREBASE_API_KEY` empty) or `VITE_DEMO_MODE=true`, the app runs fully in the browser:

- Data lives in `localStorage` (seeded sample clinic: 8 fictional patients, today's queue, appointments, visit history).
- One-click logins on the login screen: `reception@demo.clinic`, `doctor@demo.clinic`, `admin@demo.clinic` (password `demo1234`).
- Real-time updates: open two tabs (e.g. receptionist and doctor) and the queue syncs between them.
- "Reset demo data" in the header restores the sample clinic.

Run it locally with `npm install && npm run dev` and no `.env` file.

## Stack

- React + Vite + Tailwind CSS
- Firebase Auth (Email/Password)
- Firestore (real-time queue + reports)
- Firebase Hosting

## Local Setup

1. Install dependencies:
   - `npm install`
2. Create `.env` from `.env.example`.
3. Start dev server:
   - `npm run dev`

## Build

- `npm run build`

## Roles

- `receptionist`: patient registration, check-in, appointment booking.
- `doctor`: queue updates and follow-up appointments.
- `admin`: role management + activity monitoring.

## Deployment

- Manual:
  - `npm run build`
  - `firebase deploy --only hosting`
- CI/CD:
  - Push to `main` to trigger Firebase Hosting workflow.

## Firebase Console Checklist

- Enable Email/Password under Authentication.
- Publish `firestore.rules`.
- Create indexes from `firestore.indexes.json`.
- Set at least one `users/{uid}.role = "admin"` for operations.

