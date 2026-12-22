import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const EVENT_TYPES = ["Corporate", "Gala", "Retreat", "Mystery Soirée", "Wedding", "Birthday", "Other"];
const MENUS = ["Cocktail", "Plated", "Buffet", "Tapas", "Other"];

const DEFAULT_FORM_VALUES = {
  name: "",
  numberOfGuests: "",
  date: "",
  location: "",
  eventType: "Corporate",
  dressCode: "",
  budget: "",
  menu: "Cocktail",
};

function Field({ label, children, optional }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex justify-between text-sm font-medium text-onyx/80">
        {label} {optional && <span className="font-normal text-stone">Optional</span>}
      </span>
      {children}
    </label>
  );
}

function Chips({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onChange(o)} aria-pressed={o === value}
          className={`rounded-full px-4 py-2 text-sm ring-1 transition
            ${o === value ? "bg-emerald-ink text-ivory ring-emerald-ink" : "bg-white text-onyx ring-black/10 hover:ring-gold"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}

function EventCreatePage() {
  const [event, setEvent] = useState({ ...DEFAULT_FORM_VALUES });
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setEvent({ ...event, [e.target.name]: e.target.value });

  const handleEventCreateSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSaving(true);
    try {
      await axios.post(`${API_URL}/api/manage/events`, {
        ...event,
        numberOfGuests: event.numberOfGuests ? Number(event.numberOfGuests) : undefined,
        budget: event.budget ? Number(event.budget) : undefined,
      });
      navigate("/dashboard");
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Something went wrong. Please try again.");
      setSaving(false);
    }
  };

  const input = "w-full rounded-xl border-0 bg-ivory/70 px-4 py-3 text-onyx ring-1 ring-black/10 placeholder:text-stone/70 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-ink";

  return (
    <div className="min-h-screen bg-gradient-to-b from-ivory to-[#EFE7D8] font-sans text-onyx">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Link to="/dashboard" className="font-display text-2xl tracking-wide text-emerald-ink">Maison Intrigue</Link>
        <Link to="/dashboard" className="text-sm text-stone hover:text-emerald-ink">← Back to dashboard</Link>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-24">
        <p className="mb-3 pt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold">New event</p>
        <h1 className="font-display text-5xl leading-[1.05] text-emerald-ink">Let's get started.</h1>
        <p className="mt-3 mb-10 text-lg text-onyx/60">Tell us the essentials — we'll shape the rest with you.</p>

        <form onSubmit={handleEventCreateSubmit}
          className="space-y-6 rounded-3xl bg-white/80 p-6 sm:p-8 ring-1 ring-black/5 shadow-[0_8px_32px_rgba(15,59,46,0.06)]">
          <Field label="Event name">
            <input name="name" value={event.name} onChange={handleChange} className={input} placeholder="e.g. Q3 Leadership Gala" required autoComplete="off" />
          </Field>

          <Field label="What are you celebrating?">
            <Chips options={EVENT_TYPES} value={event.eventType} onChange={(eventType) => setEvent({ ...event, eventType })} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date" optional><input type="date" name="date" value={event.date} onChange={handleChange} className={input} /></Field>
            <Field label="Number of guests" optional><input type="number" min="1" name="numberOfGuests" value={event.numberOfGuests} onChange={handleChange} className={input} /></Field>
            <Field label="Location" optional><input name="location" value={event.location} onChange={handleChange} className={input} placeholder="City, venue or destination" /></Field>
            <Field label="Dress code" optional><input name="dressCode" value={event.dressCode} onChange={handleChange} className={input} placeholder="e.g. Black tie" /></Field>
            <Field label="Budget" optional><input type="number" min="0" name="budget" value={event.budget} onChange={handleChange} className={input} /></Field>
          </div>

          <Field label="Menu style">
            <Chips options={MENUS} value={event.menu} onChange={(menu) => setEvent({ ...event, menu })} />
          </Field>

          {errorMessage && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">{errorMessage}</p>}

          <button type="submit" disabled={saving}
            className="w-full rounded-full bg-emerald-ink py-4 font-semibold text-ivory transition hover:bg-emerald-soft disabled:opacity-60">
            {saving ? "Saving…" : "Create event"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default EventCreatePage;
