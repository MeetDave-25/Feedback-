// POST /api/submit  { seat, name, rating, opinion }  → saves one answer
import { saveAnswer, storeError } from "./_store.js";

const text = (v, max) => String(v ?? "").trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  const seat = text(body.seat, 20);
  const name = text(body.name, 60);
  const opinion = text(body.opinion, 2000);
  const rating = /^[1-5]$/.test(String(body.rating ?? "")) ? Number(body.rating) : null;
  if (!seat || !name || !opinion) return res.status(400).json({ error: "Seat number, name and opinion are required" });

  try {
    await saveAnswer({ seat, name, rating, opinion, created_at: new Date().toISOString() });
    res.status(200).json({ ok: true });
  } catch (err) {
    storeError(res, err);
  }
}
