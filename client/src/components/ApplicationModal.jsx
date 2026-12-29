import { useEffect, useState } from "react";

const STATUS_OPTIONS = ["Applied", "Interview", "Offer", "Rejected"];

const emptyForm = {
  company: "",
  role: "",
  status: "Applied",
  location: "",
  jobUrl: "",
  salary: "",
  appliedDate: "",
  notes: "",
};

export default function ApplicationModal({ open, initial, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(
        initial
          ? {
              company: initial.company || "",
              role: initial.role || "",
              status: initial.status || "Applied",
              location: initial.location || "",
              jobUrl: initial.jobUrl || "",
              salary: initial.salary || "",
              appliedDate: initial.appliedDate || "",
              notes: initial.notes || "",
            }
          : { ...emptyForm, appliedDate: new Date().toISOString().slice(0, 10) }
      );
      setError("");
    }
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, saving, onClose]);

  if (!open) return null;

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required.");
      return;
    }
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message || "Failed to save application.");
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={initial ? "Edit application" : "Add application"}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">{initial ? "Update record" : "New record"}</p>
            <h2>{initial ? "Edit application" : "Add application"}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close" disabled={saving}>
            ×
          </button>
        </div>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <form className="form modal-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Company *</span>
              <input className="input" value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="e.g. Northstar Labs" required />
            </label>
            <label className="field">
              <span>Role *</span>
              <input className="input" value={form.role} onChange={(e) => set("role", e.target.value)} placeholder="e.g. Full Stack Developer" required />
            </label>
            <label className="field">
              <span>Status</span>
              <select className="input" value={form.status} onChange={(e) => set("status", e.target.value)}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Applied date</span>
              <input type="date" className="input" value={form.appliedDate} onChange={(e) => set("appliedDate", e.target.value)} />
            </label>
            <label className="field">
              <span>Location</span>
              <input className="input" value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Remote / Hybrid" />
            </label>
            <label className="field">
              <span>Salary / CTC</span>
              <input className="input" value={form.salary} onChange={(e) => set("salary", e.target.value)} placeholder="e.g. 12 LPA" />
            </label>
          </div>

          <label className="field">
            <span>Job URL</span>
            <input className="input" value={form.jobUrl} onChange={(e) => set("jobUrl", e.target.value)} placeholder="https://..." />
          </label>

          <label className="field">
            <span>Notes</span>
            <textarea className="input textarea" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Recruiter name, follow-up notes, interview details..." rows={4} />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-shine" disabled={saving}>
              {saving ? <span className="btn-loader" aria-hidden="true" /> : null}
              {saving ? "Saving..." : initial ? "Save changes" : "Add application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
