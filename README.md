# Clinic Management System

The front desk and the doctor's queue for a physiotherapy clinic in Addis Ababa. Reception registers
patients, checks them in and books appointments; doctors see the waiting room update live and move
each visit along; an admin decides who gets which role and can see who did what.

**Live demo:** [clinic-flow-demo-ecru.vercel.app](https://clinic-flow-demo-ecru.vercel.app)
(demo mode, fictional patients, one-click logins)

![Reception screen](docs/screenshots/reception.png)

![Doctor's waiting-room queue](docs/screenshots/doctor.png)

## What it does

- **Reception**: register a patient (name, phone, card number), check them into the waiting room,
  book future appointments.
- **Doctor**: a waiting-room queue that updates the moment reception checks someone in. Start a
  consultation, complete it, book a follow-up.
- **Admin**: approve new staff and pick their role, and read the activity log.
- **Reports** for everyone on staff: patients seen today, this month, or in any date range, with
  check-in and completion times.

## How it's built

- **React 19, Vite, TypeScript, Tailwind 4**, with each role's screen in its own lazy-loaded chunk.
- **Firebase Auth + Firestore.** The queue is a Firestore listener, so there's no polling and no
  server of my own to keep running.
- **Permissions live in `firestore.rules`, not in the UI.** Every read and write is checked against
  the user's role in `users/{uid}`. New sign-ups start as `pending` and can't read a single patient
  until an admin gives them a role; patients and visits can't be deleted from the client; visit
  status can only move forward (waiting → in consultation → completed).
- **One service interface, two backends.** Components import only from
  `services/clinicService.ts`, which hands back either the Firestore implementation or a demo one
  that keeps the same API over `localStorage`. That's how the public demo runs with no Firebase
  project, and it syncs across tabs: open reception in one and the doctor in another.

## Run it

```bash
npm install
npm run dev     # no .env file = demo mode
```

Demo accounts (password `demo1234`): `reception@demo.clinic`, `doctor@demo.clinic`,
`admin@demo.clinic`. "Reset demo data" in the header restores the sample clinic.

With a real Firebase project: copy `.env.example` to `.env`, fill in the web config, enable
Email/Password sign-in, then

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

and give your own account `role: "admin"` in `users/{uid}` once. After that, approve everyone else
from the Admin screen.

## Deploy

`main` deploys to Firebase Hosting through GitHub Actions (`.github/workflows/`); pull requests get
a preview channel. `npm run build` type-checks and builds into `dist/`.

`OPERATOR_GUIDE.md` is the guide for clinic staff and `CLIENT_HANDOFF.md` the checklist for handing
the project over.
