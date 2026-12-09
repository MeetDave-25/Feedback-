# ✎ Calling System — feedback form

A simple feedback form for the **Calling System**: **seat number**, **name**, an optional 1–5 star
**rating** and **your opinion about the system**. No database: every answer goes straight into a
**Google Sheet** in your Google account, which you can download as Excel any time.

## Setup (one time, ~5 minutes)

1. Go to **sheets.google.com** and create a blank sheet. Name it e.g. *Calling System Feedback*.
2. In the sheet: **Extensions → Apps Script**. Delete the code you see, paste everything from
   `google-apps-script.js`, and click **Save** (💾).
3. Click **Deploy → New deployment**. Click the ⚙ next to "Select type" and pick **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **Authorize access**, choose your Google account.
     If you see "Google hasn't verified this app": **Advanced → Go to (project) (unsafe) → Allow**
     (it's your own script, only writing to your own sheet).
4. Copy the **Web app URL** (ends with `/exec`).
5. Open `config.js` and paste it between the quotes:
   `window.SHEET_URL = "https://script.google.com/macros/s/.../exec";`
6. Commit / redeploy the site (Vercel updates by itself if it's linked to this repo).

Check: open the `/exec` URL in a browser; it should say *Calling System feedback is connected ✓*.
Then fill in the form once, and a **Feedback** tab with your answer appears in the sheet.

## Get the Excel file

Open the Google Sheet → **File → Download → Microsoft Excel (.xlsx)**.

Only people you share the Google Sheet with can see the answers; the form can only add rows.

If you change the Apps Script code later: **Deploy → Manage deployments → ✏ → Version: New version → Deploy**
(the URL stays the same).
