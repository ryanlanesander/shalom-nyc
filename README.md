# shalomccnyc.com

The site of the Shalom Catholic Community, New York City: one public calendar,
and an admin mode behind it for the people who keep that calendar.

Built with Next.js (App Router), TypeScript, Tailwind CSS v4 and SQLite.

## Two ways to run it

**With Google Sheets (how the live site runs).** The community's own planning
spreadsheets are the calendar. `/` shows the community calendar to everyone and
`/cell` shows the cell calendar to anyone with its password. Edit the sheet and
the site follows within about five minutes. Admin mode is off in this setup.
Everything is configured by environment variables, which stay out of this
public repository:

| Variable | What it is |
| --- | --- |
| `COMMUNITY_SHEET_CSV_URL` | CSV export address of the community sheet; setting it turns this mode on |
| `CELL_SHEET_CSV_URL` | CSV export address of the cell sheet |
| `CELL_PASSWORD` | the password for `/cell`; changing it signs everyone out |
| `CELL_SESSION_SECRET` | a long random string that signs the `/cell` cookie |

The CSV address of a sheet is
`https://docs.google.com/spreadsheets/d/<sheet id>/export?format=csv` (its first
tab), and the sheet must be readable by anyone with the link. The community
sheet's status column is used to leave out cancelled and postponed events; its
review columns are never read. `lib/sheets.ts` holds the reading rules and
`npm test` checks them.

**With the built-in database.** Leave `COMMUNITY_SHEET_CSV_URL` unset and the
site runs on SQLite with the admin mode described below.

## Running it

```bash
npm install
npm run seed     # creates data/shalom.db with the roster, a term of events, two accounts
npm run dev      # http://localhost:3000
```

`npm run seed` prints the two sign-in accounts it created. The defaults are
`office@shalomccnyc.com` / `tau-and-mantle` and `beatriz@shalomccnyc.com` /
`magnificat` — **change them before this is on the open internet**, either by
seeding with `ADMIN_PASSWORD=… npm run seed` or by updating `people.password_hash`.

For production: `npm run build && npm run start`.

`npm run smoke` drives a browser through the whole admin flow — create a
clashing event, watch the conflict report react, edit it, tick a to-do, delete
it — against a seeded database and a running server.

## The two pages

### `/` — the public calendar

The schedule reads in four views — **day, week, month, year** — with the same
navigation in each: arrows, *Today*, and a ministry filter. The view and the
date live in the URL (`/?view=month&date=2026-12-01`), so any day can be linked
to directly.

Every event carries a time, a location and a short description. A **card image**
(shown on the schedule) and a **hero image** (shown when the event is opened)
are optional; events without them are laid out for that and look intentional.

### `/admin` — admin mode

Marked by the **Franciscan tau** at the top left, so there is never a doubt
about which mode you are in. The schedule below it is the same schedule, laid
out the same way, plus:

1. **Editing.** Click any event to change its time, location, description,
   images, ministries and people; `+ New event` or the `+` on any day creates
   one. Delete asks first.
2. **Ministry tags.** Music, Core Team, SH82 Cafe and Prayer Group. Each has its
   own colour and carries it through every view, chip and the year summary.
3. **People.** Search the roster, add someone to an event with an optional role,
   or type a new name to add them to the roster on the spot.
4. **Conflicts.** Overlapping events are checked for four kinds of clash —
   the same *person* in two places, a double-booked *location*, a *ministry*
   stretched across two events, and plain *time* overlaps. Findings appear in a
   report above the calendar covering whatever range is on screen. It can be
   dismissed; the dismissal is remembered against that exact set of conflicts,
   so it comes back by itself as soon as the schedule changes.
5. **To-do list.** Each account has its own list, kept as a markdown document.
   *Checklist* renders it with working checkboxes; *Markdown* is the raw source.
   It saves as you type.

## How it is put together

```
app/                 routes: / , /admin , /api/*
components/schedule/ the four views, shared by both pages
components/admin/    editor, conflict report, to-do drawer, sign-in
lib/db.ts            SQLite access; lib/schema.mjs is the one schema definition
lib/conflicts.ts     the conflict rules
lib/dates.ts         calendar maths
scripts/seed.mjs     sample data
```

**Times** are stored as naive New York wall-clock strings (`2026-09-13T19:00`).
The parish lives in one time zone, and this keeps sorting, overlap checks and
the calendar grids free of UTC drift.

**Accounts** are rows in `people` that have a password. Sign-in issues a random
token stored in `sessions` and set as an httpOnly cookie; passwords are hashed
with scrypt. Every mutating API route requires that session.

**Images** may be pasted in as URLs or uploaded (≤ 6 MB, images only) to
`public/uploads/`.

## Deploying

Any Node host that gives you a writable disk will do — `data/shalom.db` and
`public/uploads/` both need to persist between deploys, so point `DATABASE_PATH`
at a volume. On a platform with an ephemeral filesystem (Vercel and friends),
use Google Sheets as the calendar, or swap `lib/db.ts` for a hosted database; it is
the only file that talks to SQLite.
