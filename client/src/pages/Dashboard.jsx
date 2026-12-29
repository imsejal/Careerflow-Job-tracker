import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import ApplicationModal from "../components/ApplicationModal";
import BrandMark from "../components/BrandMark";

const STATUSES = ["All", "Applied", "Interview", "Offer", "Rejected"];
const PIPELINE_TONES = {
  Applied: "blue",
  Interview: "amber",
  Offer: "green",
  Rejected: "rose",
};

const STAT_ICONS = {
  Total: (
    <path d="M4 8a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V8zm4-2V5a2 2 0 012-2h4a2 2 0 012 2v1M4 12h16" />
  ),
  Applied: (
    <path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" />
  ),
  Interview: (
    <path d="M4 7a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7zm4-2V3m8 2V3M4 11h16M9 15l2 2 4-4" />
  ),
  Offer: (
    <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.5 6.8 19.1l1-5.8L3.5 9.2l5.9-.9L12 3z" />
  ),
  Rejected: (
    <path d="M12 21a9 9 0 100-18 9 9 0 000 18zm-3.5-3.5l7-7m0 7l-7-7" />
  ),
};

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

function statusClass(status) {
  return `badge badge-${PIPELINE_TONES[status] || "neutral"}`;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getInitials(name) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "CF";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function useCountUp(target) {
  const [display, setDisplay] = useState(0);
  const prev = useRef(0);

  useEffect(() => {
    const from = prev.current;
    const to = Number(target) || 0;
    if (from === to) {
      setDisplay(to);
      return;
    }
    const duration = 550;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else prev.current = to;
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      prev.current = to;
    };
  }, [target]);

  return display;
}

function StatCard({ label, value, tone, delay }) {
  const animated = useCountUp(value);
  return (
    <div className={`stat-card tone-${tone} reveal`} style={{ animationDelay: `${delay}s` }}>
      <div className="stat-top">
        <span className="stat-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            {STAT_ICONS[label]}
          </svg>
        </span>
        <span className="stat-glow" aria-hidden="true" />
      </div>
      <p className="stat-value">{animated}</p>
      <p className="stat-label">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: { Applied: 0, Interview: 0, Offer: 0, Rejected: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sort, setSort] = useState("newest");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const toastTimer = useRef(null);
  const loadedOnce = useRef(false);

  function showToast(message) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  async function load() {
    if (!loadedOnce.current) setLoading(true);
    setError("");
    try {
      const params = { sort };
      if (statusFilter !== "All") params.status = statusFilter;
      if (query.trim()) params.q = query.trim();
      const [appsRes, statsRes] = await Promise.all([api.listApplications(params), api.getStats()]);
      setApps(appsRes.applications || []);
      setStats(statsRes.stats || { total: 0, byStatus: { Applied: 0, Interview: 0, Offer: 0, Rejected: 0 } });
      loadedOnce.current = true;
    } catch (err) {
      setError(err.message || "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, sort]);

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const counts = useMemo(() => {
    const by = stats.byStatus || {};
    return [
      { label: "Total", value: stats.total || 0, tone: "neutral" },
      { label: "Applied", value: by.Applied || 0, tone: "blue" },
      { label: "Interview", value: by.Interview || 0, tone: "amber" },
      { label: "Offer", value: by.Offer || 0, tone: "green" },
      { label: "Rejected", value: by.Rejected || 0, tone: "rose" },
    ];
  }, [stats]);

  const pipeline = useMemo(() => {
    const by = stats.byStatus || {};
    const total = stats.total || 0;
    return ["Applied", "Interview", "Offer", "Rejected"].map((status) => ({
      status,
      value: by[status] || 0,
      percent: total ? ((by[status] || 0) / total) * 100 : 0,
      tone: PIPELINE_TONES[status],
    }));
  }, [stats]);

  const firstName = (user?.name || "").trim().split(/\s+/)[0] || "there";
  const initials = getInitials(user?.name);
  const hasFilters = query.trim() || statusFilter !== "All" || sort !== "newest";

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(app) {
    setEditing(app);
    setModalOpen(true);
  }

  function clearFilters() {
    setQuery("");
    setStatusFilter("All");
    setSort("newest");
  }

  async function handleSave(form) {
    setSaving(true);
    try {
      if (editing) {
        await api.updateApplication(editing.id, form);
        showToast("Application updated");
      } else {
        await api.createApplication(form);
        showToast("Application added");
      }
      setModalOpen(false);
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(app) {
    if (!window.confirm(`Delete application for ${app.role} at ${app.company}?`)) return;
    try {
      await api.deleteApplication(app.id);
      showToast("Application deleted");
      await load();
    } catch (err) {
      setError(err.message || "Failed to delete application.");
    }
  }

  async function quickStatusChange(app, status) {
    try {
      await api.updateApplication(app.id, { status });
      showToast(`Moved to ${status}`);
      await load();
    } catch (err) {
      setError(err.message || "Failed to update status.");
    }
  }

  return (
    <div className="app-page">
      <div className="bg-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <div className="shell">
        <header className="topbar reveal" style={{ animationDelay: "0.02s" }}>
          <div className="brandBlock">
            <BrandMark size={52} className="brand-mark-glow" />
            <div>
              <div className="brand-kicker">
                <span className="brand-name">Careerflow</span>
                <span className="kicker-divider" />
                <span className="eyebrow">Your career board</span>
              </div>
              <h1 className="page-title">
                {getGreeting()}, <span className="title-accent">{firstName}</span>
              </h1>
              <p className="muted">Here&apos;s where your next opportunity stands.</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="user-chip" title={user?.email}>
              <div className="avatar">{initials}</div>
              <div className="user-meta">
                <span className="user-name">{user?.name}</span>
                <span className="user-email">{user?.email}</span>
              </div>
            </div>
            <button className="btn btn-secondary" onClick={logout} aria-label="Log out">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
              Log out
            </button>
          </div>
        </header>

        <section className="stats-grid" aria-label="Application summary">
          {counts.map((c, i) => (
            <StatCard key={c.label} label={c.label} value={c.value} tone={c.tone} delay={0.08 + i * 0.06} />
          ))}
        </section>

        <section className="pipeline-card reveal" style={{ animationDelay: "0.38s" }} aria-label="Pipeline breakdown">
          <div className="pipeline-head">
            <div>
              <p className="eyebrow">Pipeline snapshot</p>
              <h2 className="pipeline-title">Progress at a glance</h2>
            </div>
            <span className="pipeline-total">
              <strong>{stats.total || 0}</strong> {stats.total === 1 ? "application" : "applications"}
            </span>
          </div>
          <div className="pipeline-track">
            {pipeline.map((p) =>
              p.value > 0 ? (
                <span
                  key={p.status}
                  className={`pipeline-segment seg-${p.tone}`}
                  style={{ width: `${p.percent}%` }}
                  title={`${p.status}: ${p.value}`}
                />
              ) : null
            )}
            {!stats.total && <span className="pipeline-segment seg-empty" style={{ width: "100%" }} />}
          </div>
          <div className="pipeline-legend">
            {pipeline.map((p) => (
              <div className="legend-item" key={p.status}>
                <span className={`legend-dot dot-${p.tone}`} />
                <span className="legend-label">{p.status}</span>
                <strong>{p.value}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel reveal" style={{ animationDelay: "0.44s" }}>
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Applications</h2>
              <p className="muted">Manage your job pipeline in one place.</p>
            </div>
            <button className="btn btn-primary btn-shine" onClick={openCreate}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add application
            </button>
          </div>

          <div className="toolbar">
            <div className="search-wrap">
              <svg className="search-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.6-3.6" />
              </svg>
              <input
                className="input search-input"
                placeholder="Search company, role, location, notes..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search applications"
              />
              {query && (
                <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
                  ×
                </button>
              )}
            </div>
            <div className="select-wrap">
              <select className="input filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s === "All" ? "All statuses" : s}</option>
                ))}
              </select>
              <svg className="select-caret" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="select-wrap">
              <select className="input filter-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort applications">
                <option value="newest">Newest updated</option>
                <option value="oldest">Oldest created</option>
                <option value="company">Company (A-Z)</option>
                <option value="applied_date">Applied date</option>
              </select>
              <svg className="select-caret" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {error && <div className="alert alert-error" role="alert">{error}</div>}

          {loading ? (
            <div className="skeleton-list" aria-label="Loading applications">
              {[0, 1, 2, 3].map((i) => (
                <div className="skeleton-row" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
                  <span className="sk sk-company" />
                  <span className="sk sk-status" />
                  <span className="sk sk-date" />
                  <span className="sk sk-date" />
                  <span className="sk sk-actions" />
                </div>
              ))}
            </div>
          ) : apps.length === 0 ? (
            <div className="empty-state">
              <div className="empty-art" aria-hidden="true">
                <svg width="76" height="76" viewBox="0 0 76 76" fill="none">
                  <rect x="10" y="16" width="56" height="46" rx="12" fill="#22304a" stroke="#3b4a67" strokeWidth="2" />
                  <path d="M22 31h24M22 41h16" stroke="#7ea0d6" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="54" cy="49" r="12" fill="#8f7bb5" />
                  <path d="M54 43v12M48 49h12" stroke="#f8f6f2" strokeWidth="2.6" strokeLinecap="round" />
                </svg>
              </div>
              <p className="empty-title">{hasFilters ? "No matching applications" : "Your pipeline starts here"}</p>
              <p className="muted">
                {hasFilters
                  ? "Try a different search or clear your filters."
                  : "Add your first role and start tracking every step."}
              </p>
              {hasFilters ? (
                <button className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>
              ) : (
                <button className="btn btn-primary btn-shine" onClick={openCreate}>Add application</button>
              )}
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Company / Role</th>
                    <th>Status</th>
                    <th>Applied</th>
                    <th>Location</th>
                    <th>Notes</th>
                    <th className="th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map((app, i) => (
                    <tr key={app.id} className="table-row" style={{ animationDelay: `${Math.min(i * 0.035, 0.35)}s` }}>
                      <td>
                        <div className="company-cell">
                          <span className="company-name">{app.company}</span>
                          <span className="role-name">{app.role}</span>
                          {app.jobUrl && (
                            <a className="link" href={app.jobUrl} target="_blank" rel="noreferrer">View posting ↗</a>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="status-cell">
                          <span className={statusClass(app.status)}>{app.status}</span>
                          <select
                            className="status-select"
                            value={app.status}
                            onChange={(e) => quickStatusChange(app, e.target.value)}
                            aria-label={`Change status for ${app.company}`}
                          >
                            {STATUSES.filter((s) => s !== "All").map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="muted-cell">{formatDate(app.appliedDate)}</td>
                      <td className="muted-cell">{app.location || "—"}</td>
                      <td className="notes-cell" title={app.notes || ""}>{app.notes || "—"}</td>
                      <td className="actions-cell">
                        <button className="icon-action" onClick={() => openEdit(app)} title="Edit" aria-label={`Edit ${app.company}`}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
                          </svg>
                        </button>
                        <button className="icon-action danger" onClick={() => handleDelete(app)} title="Delete" aria-label={`Delete ${app.company}`}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m3 0l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="footer">
          <p>© {new Date().getFullYear()} Careerflow · Your private job search workspace</p>
        </footer>
      </div>

      <ApplicationModal
        open={modalOpen}
        initial={editing}
        onClose={() => { if (!saving) { setModalOpen(false); setEditing(null); } }}
        onSave={handleSave}
        saving={saving}
      />

      <div className={`toast ${toast ? "toast-visible" : ""}`} role="status" aria-live="polite">
        <span className="toast-check" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {toast}
      </div>
    </div>
  );
}
