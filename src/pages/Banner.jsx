export default function Banner({ title, accent, icon }) {
  return (
    <div className="banner">
      <h1>{title} <em>{accent}</em></h1>
      {icon === "✈️" ? (
        <Flight />
      ) : (
        <div className="track" aria-hidden="true"><span>{icon}</span></div>
      )}
    </div>
  );
}

// The plane takes off from one dot and lands at the other
function Flight() {
  return (
    <div className="sky" aria-hidden="true">
      <span className="cloud">☁️</span>
      <span className="cloud two">☁️</span>
      <span className="flyer">
        <span className="craft">
          <svg viewBox="0 0 24 24" width="46" height="46">
            <path d="M3 10.5 1.5 7h2L6 10h4L7 3h2.5L15 10h5c2 0 3 1 3 2s-1 2-3 2h-5l-5.500 7H7l3-7H6l-2.500 3h-2L3 13.500z" />
          </svg>
        </span>
      </span>
    </div>
  );
}
