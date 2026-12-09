// Shared helpers for the API routes. Files starting with "_" are not routes on Vercel.
// Answers live in this Vercel project's Blob store: one small JSON file per answer,
// so two people submitting at once never overwrite each other.
import { put, list, get, del } from "@vercel/blob";
import { createHash, timingSafeEqual } from "node:crypto";

const PREFIX = "feedback/";

// The store is meant to be Private; a Public store also works.
async function eitherAccess(fn) {
  try { return await fn("private"); }
  catch (err) {
    if (/access/i.test(String(err?.message))) return fn("public");
    throw err;
  }
}

export async function saveAnswer(answer) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await eitherAccess((access) =>
    put(`${PREFIX}${id}.json`, JSON.stringify(answer), {
      access, contentType: "application/json", addRandomSuffix: true,
    }),
  );
}

async function allBlobs() {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

async function readOne(url) {
  const res = await eitherAccess((access) => get(url, { access, useCache: false }));
  if (!res?.stream) return null;
  try { return JSON.parse(await new Response(res.stream).text()); } catch { return null; }
}

// Every answer, oldest first.
export async function readAnswers() {
  const blobs = await allBlobs();
  const out = [];
  for (let i = 0; i < blobs.length; i += 20) {
    const batch = await Promise.all(blobs.slice(i, i + 20).map((b) => readOne(b.url)));
    out.push(...batch.filter(Boolean));
  }
  return out.sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
}

export async function deleteAnswers() {
  const urls = (await allBlobs()).map((b) => b.url);
  for (let i = 0; i < urls.length; i += 500) await del(urls.slice(i, i + 500));
  return urls.length;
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
  const msg = /token|BLOB_READ_WRITE/i.test(String(err?.message))
    ? "Storage isn't connected: Vercel → Storage → create a Blob store and connect it to this project, then redeploy."
    : "Server error, try again";
  res.status(500).json({ error: msg });
}
