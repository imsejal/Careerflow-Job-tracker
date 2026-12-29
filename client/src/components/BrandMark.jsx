export default function BrandMark({ size = 40, className = "" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Careerflow logo"
    >
      <defs>
        <linearGradient id="cf-logo-gradient" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6f93c9" />
          <stop offset="0.55" stopColor="#8f7bb5" />
          <stop offset="1" stopColor="#b3a3d6" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill="#121a2b" stroke="#3b4a67" strokeWidth="2" />
      <rect x="13" y="13" width="38" height="38" rx="12" fill="url(#cf-logo-gradient)" />
      <path
        d="M23 32.5L29.5 39L41.5 25.5"
        stroke="#f8f6f2"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
