// Shared helpers for the API routes. Files starting with "_" are not routes on Vercel.
// Answers are stored in a Neon Postgres database. The connection string is read from the
// DATABASE_URL environment variable in Vercel; it is never written in the code.
import { neon } from "@neondatabase/serverless";
import { createHash, timingSafeEqual } from "node:crypto";

let sql;
let ready;

// Connects and creates the table the first time it is needed.
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL missing");
  sql ??= neon(process.env.DATABASE_URL);
  ready ??= sql`
    create table if not exists feedback (
      id bigserial primary key,
      created_at timestamptz not null default now(),
      seat text not null check (char_length(seat) between 1 and 20),
      name text not null check (char_length(name) between 1 and 60),
      rating smallint check (rating between 1 and 5),
      opinion text not null check (char_length(opinion) between 1 and 2000)
    )`.catch((err) => { ready = undefined; throw err; });
  return ready.then(() => sql);
}

export async function saveAnswer({ seat, name, rating, opinion }) {
  const q = await db();
  await q`insert into feedback (seat, name, rating, opinion) values (${seat}, ${name}, ${rating}, ${opinion})`;
}

// Every answer, oldest first.
export async function readAnswers() {
  const q = await db();
  return q`select seat, name, rating, opinion, created_at from feedback order by created_at, id`;
}

export async function deleteAnswers() {
  const q = await db();
  const rows = await q`delete from feedback returning id`;
  return rows.length;
}

// Admin check: the password is the ADMIN_PASSWORD environment variable in Vercel.
// Returns true, or sends the error response and returns false.
export function isAdmin(req, res) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    res.status(500).json({ error: "Set ADMIN_PASSWORD in Vercel → Settings → Environment Variables, then redeploy." });
    return false;
  }
  const given = String(req.headers["x-admin-password"] || "");
  const h = (s) => createHash("sha256").update(s).digest();
  if (!timingSafeEqual(h(given), h(expected))) {
    res.status(401).json({ error: "Wrong password" });
    return false;
  }
  return true;
}

export function storeError(res, err) {
  console.error(err);
  const msg = /DATABASE_URL missing/.test(String(err?.message))
    ? "Database isn't connected: add DATABASE_URL in Vercel → Settings → Environment Variables, then redeploy."
    : "Server error, try again";
  res.status(500).json({ error: msg });
}
