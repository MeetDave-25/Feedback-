# ✎ Calling System — feedback form

A feedback form for the **Calling System**: **seat number**, **name**, an optional 1–5 star **rating**
and **your opinion about the system**. Answers are saved in a **Neon Postgres** database, and you download them as an **Excel file**
from the admin page.

| Page | |
|---|---|
| `/` | The form people fill in (share this link) |
| `/admin` | Your page: see all answers, **download excel**, delete all. Needs the admin password. |

## Setup on Vercel (one time)

Vercel → project **feedback-form** → **Settings → Environment Variables**, add two variables:

| Name | Value |
|---|---|
| `DATABASE_URL` | your Neon connection string (`postgresql://…neon.tech/neondb?sslmode=require…`) |
| `ADMIN_PASSWORD` | a password you choose for the admin page |

Then **Deployments → ⋯ → Redeploy**. The `feedback` table is created automatically on the first answer.
Never put the connection string in the code: it contains the database password.

You can also see the answers in Neon → your project → **Tables → feedback**.

## After all responses

`/admin` → **download excel** gives `calling-system-feedback-<date>.xlsx` with
No., Date & Time (India time), Seat No., Name, Rating, Opinion, and the average rating.
**delete all** clears the answers for the next session (download first; it can't be undone).

## Files

- `index.html`, `admin.html`, `style.css`: the pages
- `api/submit.js`: saves one answer · `api/responses.js`: lists / deletes · `api/export.js`: builds the Excel file
- `api/_store.js`: database (Neon) and password helpers
