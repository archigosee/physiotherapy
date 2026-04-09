# Operator Guide

## Receptionist Workflow

1. Open `Reception` tab.
2. Register patient with name, phone, and card ID.
3. Select patient and click `Check-in Patient`.
4. Book future appointment if needed.

## Doctor Workflow

1. Open `Doctor` tab.
2. For next patient, click `Start Consultation`.
3. After session, click `Complete`.
4. In follow-up section, enter date/time/notes and click `Save Follow-up`.

## Admin Workflow

1. Open `Admin` tab.
2. Change role (Receptionist, Doctor, Admin) using role dropdown.
3. Review `Recent Activity` for key actions.

## Reports

- `Reports` tab shows:
  - Patients seen today
  - Patients seen this month
  - Custom date-range count

## Troubleshooting

- Blank screen:
  - Verify `.env` values are set.
  - Restart dev server after env changes.
- Permission denied:
  - Confirm logged-in user role in Firestore `users` collection.
  - Confirm rules were published.
- Missing data:
  - Check Firestore indexes and any pending index builds.

