# EduPulse AI

A working demo of the EduPulse AI school platform: a public website and the apps for head office, principals, class teachers, a Montessori teacher, accounts, the inclusion lead and parents. All data is made up and lives in the browser, so there is no backend and no password.

## Run it

```
npm install
npm run build
npm start
```

Open `/signin` and pick a role.

## Try the story

1. **Class teacher (Sadia Anwar, 6-A):** mark attendance, save a lesson record, send daily reports.
2. **Class teacher:** open Exam intelligence, check the 8 answers the AI was unsure about, release the Maths test.
3. **Parent (Fatima Raza):** read today's report in English or Urdu, see Ayesha's topic results, pay a fee, message the teacher, book a meeting.
4. **Montessori teacher:** run the day's flow, record observations, send next week's supply request.
5. **Principal:** see the supply request and campus flags.
6. **Head office:** the seven management numbers, every campus, and the Class 6 Maths comparison.
7. **Accounts / Inclusion lead:** fee reminders; restricted support plans.

Use "Reset demo data" in the menu to start again.

## Where things live

- `src/lib/data.ts` the dummy database, seed and actions. Replace with API calls later.
- `src/apps/` one file per area: office, flags, students, teacher, exams, plans, montessori, money, parent.
- `src/apps/scope.ts` who can see what.
- `src/app/page.tsx` the public website.

Based on the EduPulse AI Project Concept & Developer Brief and the Management Sales Brief. No wearable, by decision.
