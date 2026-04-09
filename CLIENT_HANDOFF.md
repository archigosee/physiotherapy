# Client Handoff Checklist

## Access

- [ ] Firebase project owner/admin access transferred.
- [ ] GitHub repo admin access transferred.
- [ ] Hosting URL and custom domain shared.

## Security

- [ ] Firestore rules published from `firestore.rules`.
- [ ] Composite indexes created from `firestore.indexes.json`.
- [ ] `.env` is not committed; only `.env.example` in repository.
- [ ] At least one admin user exists in `users` collection.

## Functional Validation

- [ ] Receptionist can register patient and check-in to waiting room.
- [ ] Doctor sees queue updates in real time and can complete visits.
- [ ] Receptionist and doctor can both create appointments.
- [ ] Reports tab loads today/month and custom date range counts.
- [ ] Admin can update user roles and view activity logs.

## Operations

- [ ] Clinic staff received usage guide (`OPERATOR_GUIDE.md`).
- [ ] Backup and restore process documented.
- [ ] Incident support contacts shared.

