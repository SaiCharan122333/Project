import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import "./SignIn.css";

// Sample chat shown in the preview window
const chat = [
  { who: "Ananya", text: "Weekend in Mumbai? 🌊" },
  { who: "Rahul", text: "Only if the hotel is near the sea" },
  { who: "You", text: "On it. Adding a flight, hotel and cab ✈️" },
  { who: "Ananya", text: "Watch the budget, please 🙏" },
];

function Preview() {
  const [count, setCount] = useState(1);
  const [paused, setPaused] = useState(false);

  // Show one more message at a time, then start again
  useEffect(() => {
    if (paused) return;
    const wait = count === chat.length ? 3500 : 1400;
    const timer = setTimeout(() => setCount((count % chat.length) + 1), wait);
    return () => clearTimeout(timer);
  }, [count, paused]);

  return (
    <div className="window">
      <div className="window-bar"><i /><i /><i /><span>Mumbai weekend</span></div>
      <ul>
        {chat.slice(0, count).map((m) => (
          <li key={m.text} className={m.who === "You" ? "mine" : ""}>
            <small>{m.who}</small>
            <br />
            <p>{m.text}</p>
          </li>
        ))}
      </ul>
      <button className="pause" onClick={() => setPaused(!paused)}>
        {paused ? "▶ Play" : "⏸ Pause"}
      </button>
    </div>
  );
}

export default function SignIn({ onSignIn }) {
  const [form, setForm] = useState({ name: "", email: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function submit(e) {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError("Enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError("Enter a valid email address.");
    onSignIn({ name: form.name.trim(), email: form.email });
    navigate("/");
  }

  return (
    <div className="signin">
      <div>
        <p className="brand">Travel Planner ✈️</p>
        <p className="pill"><strong>3 in 1</strong>Flights, hotels and cabs</p>
        <h1>Plan your whole trip in one go</h1>
        <p>Sign in and we’ll fill in your booking details for you.</p>
        <form onSubmit={submit} noValidate>
          <input name="name" aria-label="Your name" placeholder="Your name" autoComplete="name" value={form.name} onChange={change} />
          <input name="email" type="email" aria-label="Email address" placeholder="Enter your email address" autoComplete="email" value={form.email} onChange={change} />
          {error && <span className="error">{error}</span>}
          <button className="button" type="submit">Get started</button>
        </form>
        <p><Link to="/">Continue as guest</Link></p>
        <small>Demo sign-in: your details stay in this browser.</small>
      </div>
      <Preview />
      <div className="bunting" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => <i key={i} />)}
      </div>
    </div>
  );
}
