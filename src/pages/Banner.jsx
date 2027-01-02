import { CarIcon } from "../components/Icons";

export default function Banner({ title, accent, icon }) {
  return (
    <div className="banner">
      <h1>{title} <em>{accent}</em></h1>
      {icon === "car" ? (
        <div className="track" aria-hidden="true">
          <span className="track-svg"><CarIcon size={28} variant="sedan" /></span>
        </div>
      ) : (
        icon !== "✈️" && <div className="track" aria-hidden="true"><span>{icon}</span></div>
      )}
    </div>
  );
}
