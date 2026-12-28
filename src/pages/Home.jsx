import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import "./Home.css";

// Change this list to change the cards and tags
const places = [
  { city: "Hyderabad", tag: "Biryani and forts", color: "#9d2a3c" },
  { city: "Bengaluru", tag: "Gardens and cafés", color: "#2f6b4f" },
  { city: "Mumbai", tag: "Sea and city lights", color: "#1f4e8c" },
  { city: "Delhi", tag: "History at every turn", color: "#a85a17" },
  { city: "Vijayawada", tag: "River and temples", color: "#5b3a8e" },
];

const photo = (city) => `url(/photos/${city.toLowerCase()}.jpg)`;

function CardStack() {
  const [front, setFront] = useState(0);
  const next = () => setFront((i) => (i + 1) % places.length);

  // Show the next card every 2.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setFront((front + 1) % places.length), 2500);
    return () => clearTimeout(timer);
  }, [front]);

  return (
    <div className="stack">
      {places.map((p, i) => (
        <button
          key={p.city}
          className="card"
          style={{ "--pos": (i - front + places.length) % places.length, "--c": p.color, "--photo": photo(p.city) }}
          onClick={next}
        >
          <strong>{p.city}</strong>
          <span>{p.tag}</span>
        </button>
      ))}
    </div>
  );
}

function Rail() {
  const [active, setActive] = useState(0);
  const section = useRef(null);
  const navigate = useNavigate();

  // Slide the section in when it scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && entry.target.classList.add("in"),
      { threshold: 0.2 }
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className="rail">
      <h2>Where to next?</h2>
      <div className="tags">
        {places.map((p, i) => (
          <button
            key={p.city}
            className={i === active ? "tag open" : "tag"}
            style={{ "--c": p.color, "--photo": photo(p.city) }}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => navigate(`/flights?to=${p.city}`)}
          >
            <span>{p.city}</span>
          </button>
        ))}
      </div>
      <p>{places[active].tag}</p>
      <Link className="button" to={`/flights?to=${places[active].city}`}>
        Fly to {places[active].city}
      </Link>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <div className="hero">
        <div>
          <h1>Find your <em>next trip.</em></h1>
          <p>Pick a flight, a hotel and a cab, then see the total cost.</p>
          <Link className="button" to="/flights">Search flights</Link>
        </div>
        <CardStack />
      </div>
      <Rail />
    </>
  );
}
