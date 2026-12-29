import BrandMark from "./BrandMark";

const FEATURES = [
  "Keep every application in one organized place",
  "Follow your progress from applied to offer",
  "Private workspace, accessible anywhere",
];

const PREVIEW_ROWS = [
  { company: "Northstar Labs", role: "Full Stack Developer", status: "Applied", tone: "blue" },
  { company: "Orbit Systems", role: "Software Engineer", status: "Interview", tone: "amber" },
  { company: "Brightpath", role: "Web Developer", status: "Offer", tone: "green" },
];

export default function AuthLayout({ eyebrow, title, subtitle, description, children, switchText }) {
  return (
    <div className="auth-page">
      <div className="bg-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <div className="auth-shell">
        <div className="auth-side reveal" style={{ animationDelay: "0.05s" }}>
          <div className="auth-brand-row">
            <BrandMark size={46} className="brand-mark-glow" />
            <span className="wordmark">Careerflow</span>
          </div>

          <p className="eyebrow">{eyebrow}</p>
          <h1 className="auth-brand">
            Every application,
            <br />
            <span>one clear view.</span>
          </h1>
          <p className="auth-copy">{description}</p>

          <div className="auth-points">
            {FEATURES.map((feature, i) => (
              <div className="auth-point" key={feature} style={{ animationDelay: `${0.18 + i * 0.08}s` }}>
                <span className="point-check" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {feature}
              </div>
            ))}
          </div>

          <div className="preview-card" aria-hidden="true">
            <div className="preview-head">
              <span className="preview-dots">
                <i /><i /><i />
              </span>
              <span className="preview-caption">Pipeline overview</span>
            </div>
            <div className="preview-bars">
              <span style={{ width: "54%", "--bar-color": "#7ea0d6" }} />
              <span style={{ width: "26%", "--bar-color": "#e6dccb" }} />
              <span style={{ width: "14%", "--bar-color": "#8bc7b0" }} />
              <span style={{ width: "6%", "--bar-color": "#d89aa8" }} />
            </div>
            <div className="preview-list">
              {PREVIEW_ROWS.map((row) => (
                <div className="preview-row" key={row.company}>
                  <div className="preview-company">
                    <span className="preview-avatar">{row.company[0]}</span>
                    <div>
                      <strong>{row.company}</strong>
                      <small>{row.role}</small>
                    </div>
                  </div>
                  <span className={`badge badge-${row.tone}`}>{row.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="auth-card reveal" style={{ animationDelay: "0.14s" }}>
          <div className="auth-card-head">
            <div className="auth-card-icon" aria-hidden="true">
              <BrandMark size={34} />
            </div>
            <p className="eyebrow">{eyebrow}</p>
            <h2>{title}</h2>
            <p className="muted">{subtitle}</p>
          </div>

          {children}

          <p className="auth-switch">{switchText}</p>
        </div>
      </div>
    </div>
  );
}
