const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

function clean(value) {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  return s === "" ? null : s;
}

function normalizeStatus(value) {
  const s = String(value || "Applied").trim();
  return STATUSES.includes(s) ? s : null;
}

function toApp(row) {
  if (!row) return null;
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    status: row.status,
    location: row.location,
    jobUrl: row.job_url,
    salary: row.salary,
    appliedDate: row.applied_date,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

router.use(requireAuth);

router.get("/", (req, res) => {
  const { q, status, sort } = req.query;
  const where = ["user_id = ?"];
  const params = [req.user.id];

  if (status && String(status).trim()) {
    const normalized = normalizeStatus(status);
    if (!normalized) return res.status(400).json({ error: "Invalid status filter." });
    where.push("status = ?");
    params.push(normalized);
  }

  if (q && String(q).trim()) {
    const term = `%${String(q).trim().toLowerCase()}%`;
    where.push("(LOWER(company) LIKE ? OR LOWER(role) LIKE ? OR LOWER(COALESCE(location, '')) LIKE ? OR LOWER(COALESCE(notes, '')) LIKE ?)");
    params.push(term, term, term, term);
  }

  let orderBy = "datetime(updated_at) DESC, id DESC";
  if (sort === "oldest") orderBy = "datetime(created_at) ASC, id ASC";
  if (sort === "company") orderBy = "LOWER(company) ASC, datetime(updated_at) DESC";
  if (sort === "applied_date") orderBy = "CASE WHEN applied_date IS NULL OR applied_date = '' THEN 1 ELSE 0 END, date(applied_date) DESC, id DESC";

  const rows = db
    .prepare(`SELECT * FROM applications WHERE ${where.join(" AND ")} ORDER BY ${orderBy}`)
    .all(...params);

  return res.json({ applications: rows.map(toApp) });
});

router.get("/stats", (req, res) => {
  const rows = db
    .prepare(
      `SELECT status, COUNT(*) as count
       FROM applications
       WHERE user_id = ?
       GROUP BY status`
    )
    .all(req.user.id);

  const byStatus = { Applied: 0, Interview: 0, Offer: 0, Rejected: 0 };
  for (const row of rows) {
    if (byStatus[row.status] !== undefined) byStatus[row.status] = row.count;
  }
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);

  return res.json({
    stats: {
      total,
      byStatus,
    },
  });
});

router.post("/", (req, res) => {
  const company = clean(req.body?.company);
  const role = clean(req.body?.role);
  const status = normalizeStatus(req.body?.status || "Applied");
  const location = clean(req.body?.location);
  const jobUrl = clean(req.body?.jobUrl);
  const salary = clean(req.body?.salary);
  const appliedDate = clean(req.body?.appliedDate);
  const notes = clean(req.body?.notes);

  if (!company) return res.status(400).json({ error: "Company is required." });
  if (!role) return res.status(400).json({ error: "Role is required." });
  if (!status) return res.status(400).json({ error: "Invalid status." });
  if (jobUrl && !/^https?:\/\//i.test(jobUrl)) return res.status(400).json({ error: "Job URL must start with http:// or https://." });

  const info = db
    .prepare(
      `INSERT INTO applications (user_id, company, role, status, location, job_url, salary, applied_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user.id, company, role, status, location, jobUrl, salary, appliedDate, notes);

  const row = db.prepare("SELECT * FROM applications WHERE id = ? AND user_id = ?").get(info.lastInsertRowid, req.user.id);
  return res.status(201).json({ application: toApp(row) });
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid application id." });

  const existing = db.prepare("SELECT * FROM applications WHERE id = ? AND user_id = ?").get(id, req.user.id);
  if (!existing) return res.status(404).json({ error: "Application not found." });

  const company = clean(req.body?.company) ?? existing.company;
  const role = clean(req.body?.role) ?? existing.role;
  const status = normalizeStatus(req.body?.status ?? existing.status);
  const location = req.body?.location !== undefined ? clean(req.body?.location) : existing.location;
  const jobUrl = req.body?.jobUrl !== undefined ? clean(req.body?.jobUrl) : existing.job_url;
  const salary = req.body?.salary !== undefined ? clean(req.body?.salary) : existing.salary;
  const appliedDate = req.body?.appliedDate !== undefined ? clean(req.body?.appliedDate) : existing.applied_date;
  const notes = req.body?.notes !== undefined ? clean(req.body?.notes) : existing.notes;

  if (!company) return res.status(400).json({ error: "Company is required." });
  if (!role) return res.status(400).json({ error: "Role is required." });
  if (!status) return res.status(400).json({ error: "Invalid status." });
  if (jobUrl && !/^https?:\/\//i.test(jobUrl)) return res.status(400).json({ error: "Job URL must start with http:// or https://." });

  db.prepare(
    `UPDATE applications
     SET company = ?, role = ?, status = ?, location = ?, job_url = ?, salary = ?, applied_date = ?, notes = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`
  ).run(company, role, status, location, jobUrl, salary, appliedDate, notes, id, req.user.id);

  const row = db.prepare("SELECT * FROM applications WHERE id = ? AND user_id = ?").get(id, req.user.id);
  return res.json({ application: toApp(row) });
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid application id." });

  const info = db.prepare("DELETE FROM applications WHERE id = ? AND user_id = ?").run(id, req.user.id);
  if (info.changes === 0) return res.status(404).json({ error: "Application not found." });
  return res.json({ ok: true });
});

module.exports = router;
