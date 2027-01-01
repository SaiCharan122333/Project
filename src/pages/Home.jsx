import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { destinations, getCityBackdrop } from "../data/destinations";
import Departures from "./Departures";
import "./Home.css";

const featuredCities = ["Tokyo", "London", "Paris", "Singapore", "Dubai", "Hyderabad", "Mumbai"];
const places = featuredCities
  .map((name) => destinations.find((d) => d.city === name))
  .filter(Boolean);

function Rail() {
  const [active, setActive] = useState(0);
  const section = useRef(null);
  const navigate = useNavigate();

  // Slide the section in when it scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && entry.target.classList.add("in"),
      { threshold: 0.15 }
    );
    if (section.current) observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  const selected = places[active];

  return (
    <section ref={section} className="rail">
      <h2>Where to next?</h2>
      <div className="tags">
        {places.map((p, i) => (
          <button
            key={p.city}
            className={i === active ? "tag open" : "tag"}
            style={{ "--c": p.color, "--photo": getCityBackdrop(p.city) }}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => navigate(`/flights?to=${encodeURIComponent(p.city)}`)}
          >
            <span>
              <strong>{p.city}</strong>
              <small>{p.code}</small>
            </span>
          </button>
        ))}
      </div>
      <p>
        <strong>{selected.country}</strong> · {selected.tag} · Plug: {selected.plug}
      </p>
      <Link className="button" to={`/flights?to=${encodeURIComponent(selected.city)}`}>
        Fly to {selected.city}
      </Link>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Departures />
      <Rail />
    </>
  );
}
