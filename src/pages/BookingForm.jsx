import { useState } from "react";
import "./BookingForm.css";

// Today's date as YYYY-MM-DD
const today = new Date().toLocaleDateString("en-CA");

const fields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", placeholder: "Your full name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@example.com" },
  { name: "phone", label: "Phone (with country code)", type: "tel", autoComplete: "tel", placeholder: "+91 98765 43210 or +44..." },
  { name: "date", label: "Travel date", type: "date" },
];

export default function BookingForm({ onBook }) {
  const [form, setForm] = useState(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return { name: user?.name || "", email: user?.email || "", phone: "", date: "" };
  });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const found = {};
    const digits = form.phone.replace(/\D/g, "");
    if (form.name.trim().length < 2) found.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email address.";
    if (digits.length < 7 || digits.length > 15) found.phone = "Enter a valid phone number (7–15 digits).";
    if (!form.date || form.date < today) found.date = "Choose today or a later date.";
    return found;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) onBook({ ...form, id: `WF${Date.now()}` });
  }

  return (
    <form className="booking" onSubmit={handleSubmit} noValidate>
      <h2>Book this trip</h2>
      {fields.map((field) => (
        <label key={field.name}>
          {field.label}
          <input
            name={field.name}
            autoComplete={field.autoComplete}
            placeholder={field.placeholder}
            aria-invalid={Boolean(errors[field.name])}
            type={field.type}
            min={field.type === "date" ? today : undefined}
            value={form[field.name]}
            onChange={handleChange}
          />
          {errors[field.name] && <span className="error">{errors[field.name]}</span>}
        </label>
      ))}
      <button type="submit">Confirm booking</button>
    </form>
  );
}
