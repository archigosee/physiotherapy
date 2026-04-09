# Clinic Management System

Lightweight clinic workflow app for receptionist, doctor, and admin teams.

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

