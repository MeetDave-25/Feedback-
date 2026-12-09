# ✎ Calling System — feedback form

A feedback form for the **Calling System**: **seat number**, **name**, an optional 1–5 star **rating**
and **your opinion about the system**. Everything stays inside this Vercel project: answers are saved in
the project's own storage (Vercel Blob), and you download them as an **Excel file** from the admin page.

| Page | |
|---|---|
| `/` | The form people fill in (share this link) |
| `/admin.html` | Your page: see all answers, **download excel**, delete all. Needs the admin password. |

## Setup on Vercel (one time, ~3 minutes)

1. **Storage**: Vercel → your project → **Storage** → **Create** → **Blob** → name it (e.g. `feedback`),
   choose **Private** access if asked → **Create** → **Connect** to this project (all environments).
2. **Password**: project → **Settings → Environment Variables** → add
   `ADMIN_PASSWORD` = a password you choose → **Save**.
3. **Redeploy**: project → **Deployments** → ⋯ on the latest → **Redeploy** (needed after steps 1–2).

Then open `/admin.html`, type the password, and you'll see the answers.

## After all responses

`/admin.html` → **download excel** gives `calling-system-feedback-<date>.xlsx` with
No., Date & Time (India time), Seat No., Name, Rating, Opinion, and the average rating.
**delete all** clears the answers for the next session (download first; it can't be undone).

## Files

- `index.html`, `admin.html`, `style.css`: the pages
- `api/submit.js`: saves one answer · `api/responses.js`: lists / deletes · `api/export.js`: builds the Excel file
- `api/_store.js`: storage and password helpers
