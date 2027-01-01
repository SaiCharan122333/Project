// Crisp monochrome SVG icons so the UI stays identical across Windows, macOS, and mobile
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function BrandMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wfGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6cb6ff" />
          <stop offset="100%" stopColor="#0a6fe8" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="13" fill="url(#wfGrad)" />
      <ellipse cx="14" cy="14" rx="5.5" ry="12" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M2 14h24" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M7.5 18.5 21 9.5l-4.5 9-2.8-3.4-6.2 3.4Z" fill="#fff" />
    </svg>
  );
}

export function SunIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

export function MoonIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}

export function SearchIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function GlobeIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

export function CarIcon({ size = 22, variant = "sedan" }) {
  if (variant === "suv") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
        <path d="M3 16v-4l2-5h11l3 5 2 1v3h-2" />
        <path d="M9 16h6" />
        <circle cx="7" cy="16.5" r="2" />
        <circle cx="17" cy="16.5" r="2" />
        <path d="M5 12h14" />
      </svg>
    );
  }
  if (variant === "mini") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
        <path d="M4 16v-3l2.2-4.5h9.6L19 13v3h-1.5" />
        <path d="M9 16h6" />
        <circle cx="7.5" cy="16.5" r="1.9" />
        <circle cx="16.5" cy="16.5" r="1.9" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <path d="M2.5 16v-3l2-1 2.5-4h8l3 4 3 1v3h-2" />
      <path d="M8.5 16h7" />
      <circle cx="6.8" cy="16.5" r="2" />
      <circle cx="17.2" cy="16.5" r="2" />
      <path d="M5 12h13" />
    </svg>
  );
}

export function TrainIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <rect x="5" y="3" width="14" height="14" rx="3" />
      <path d="M5 11h14M9 21l2-4M15 21l-2-4" />
      <circle cx="9" cy="14" r="0.8" fill="currentColor" />
      <circle cx="15" cy="14" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function PlaneIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <path d="M3 10.5 1.5 7h2L6 10h4L7 3h2.5L15 10h5c1.6 0 2.5.8 2.5 2s-.9 2-2.5 2h-5l-5.5 7H7l3-7H6l-2.5 3h-2L3 13.5Z" />
    </svg>
  );
}

export function PinIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base}>
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}
