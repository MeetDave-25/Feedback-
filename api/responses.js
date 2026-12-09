// GET    /api/responses  (header x-admin-password) → all answers as JSON
// DELETE /api/responses  (header x-admin-password) → deletes all answers
import { readAnswers, deleteAnswers, isAdmin, storeError } from "./_store.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!isAdmin(req, res)) return;
  try {
    if (req.method === "GET") return res.status(200).json(await readAnswers());
    if (req.method === "DELETE") return res.status(200).json({ deleted: await deleteAnswers() });
    res.status(405).json({ error: "Use GET or DELETE" });
  } catch (err) {
    storeError(res, err);
  }
}
