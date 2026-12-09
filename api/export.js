// GET /api/export  (header x-admin-password) → all answers as a real Excel file (.xlsx)
import ExcelJS from "exceljs";
import { readAnswers, isAdmin, storeError } from "./_store.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!isAdmin(req, res)) return;
  try {
    const answers = await readAnswers();
    const book = new ExcelJS.Workbook();
    const sheet = book.addWorksheet("Feedback", { views: [{ state: "frozen", ySplit: 1 }] });
    sheet.columns = [
      { header: "No.", key: "n", width: 6 },
      { header: "Date & Time", key: "date", width: 20, style: { numFmt: "dd-mm-yyyy hh:mm" } },
      { header: "Seat No.", key: "seat", width: 10 },
      { header: "Name", key: "name", width: 24 },
      { header: "Rating (1-5)", key: "rating", width: 12 },
      { header: "Opinion", key: "opinion", width: 70, style: { alignment: { wrapText: true, vertical: "top" } } },
    ];
    sheet.getRow(1).font = { bold: true };
    answers.forEach((a, i) => sheet.addRow({
      n: i + 1,
      // shown in India time; change IST_OFFSET if needed
      date: new Date(new Date(a.created_at).getTime() + IST_OFFSET),
      seat: a.seat, name: a.name, rating: a.rating ?? "", opinion: a.opinion,
    }));
    if (answers.length) {
      const ratings = answers.map((a) => a.rating).filter(Boolean);
      sheet.addRow({});
      const avg = sheet.addRow({ name: "Average rating", rating: ratings.length ? +(ratings.reduce((s, r) => s + r, 0) / ratings.length).toFixed(2) : "" });
      avg.font = { bold: true };
    }
    const day = new Date(Date.now() + IST_OFFSET).toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="calling-system-feedback-${day}.xlsx"`);
    res.status(200).send(Buffer.from(await book.xlsx.writeBuffer()));
  } catch (err) {
    storeError(res, err);
  }
}

// Excel has no time zones, so times are written as local India time (UTC+5:30).
const IST_OFFSET = 5.5 * 60 * 60 * 1000;
