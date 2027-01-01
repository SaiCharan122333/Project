import { CarIcon, PlaneIcon } from "../components/Icons";

export default function Banner({ title, accent, icon }) {
  return (
    <div className="banner">
      <h1>{title} <em>{accent}</em></h1>
      {icon === "✈️" ? (
        <Flight />
      ) : icon === "car" ? (
        <div className="track" aria-hidden="true">
          <span className="track-svg"><CarIcon size={28} variant="sedan" /></span>
        </div>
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
      <span className="flyer">
        <span className="craft">
          <PlaneIcon size={40} />
        </span>
      </span>
    </div>
  );
}
