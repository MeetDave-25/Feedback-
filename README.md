# ✎ Calling System — feedback form

A simple feedback form for the **Calling System**: **seat number**, **name**, an optional 1–5 star **rating** and
**your opinion about the system**. No build step, plain HTML.

| Page | What it does |
|---|---|
| `index.html` | The form people fill in |
| `data.html` | Answers saved **on this device**, as a table, with **download excel** |
| `admin.html` | Answers from **every device** (Supabase), admin sign-in, CSV download |

## Where answers are saved

1. **On the device** (always, no setup): each answer is kept in the browser where the form was filled in.
   Open `data.html` on that same device and browser to see them and download an Excel file.
   Clearing the browser's site data deletes them, so download first.
2. **In Supabase** (optional, collects answers from every phone): set up once:
   - Supabase → **SQL Editor → New query**, paste `supabase/setup.sql`, click **Run**.
   - **Authentication → Users → Add user**: your admin email and password (tick *Auto Confirm User*).
   - **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up".
   - Open `admin.html` and sign in. Answers are also in **Table Editor → feedback**.

The Supabase address and public key are in `config.js`.

## Share

Host it free with GitHub Pages: Settings → Pages → deploy from branch `main`.
Then share `https://<your-username>.github.io/<repo-name>/`.
