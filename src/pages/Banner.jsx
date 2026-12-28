export default function Banner({ title, accent, icon }) {
  return (
    <div className="banner">
      <h1>{title} <em>{accent}</em></h1>
      <div className="track" aria-hidden="true"><span>{icon}</span></div>
    </div>
  );
}
