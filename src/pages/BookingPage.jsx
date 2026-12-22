import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import AvailabilityCalendar from "../components/AvailabilityCalendar";

const API_URL = import.meta.env.VITE_API_URL;
const money = (amount, currency) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 0 }).format(amount / 100);
const prettyDate = (key) =>
  new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" });

function Step({ n, title, children }) {
  return (
    <section className="rounded-3xl bg-white/80 backdrop-blur p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_32px_rgba(15,59,46,0.06)] ring-1 ring-black/5">
      <div className="flex items-center gap-3 mb-6">
        <span className="grid place-items-center size-7 rounded-full bg-emerald-ink text-ivory text-xs font-semibold">{n}</span>
        <h2 className="text-sm font-semibold tracking-[0.14em] uppercase text-onyx/80">{title}</h2>
      </div>
      {children}
    </section>
  );
}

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

function BookingPage() {
  const [params] = useSearchParams();
  const [packages, setPackages] = useState([]);
  const [currency, setCurrency] = useState("usd");
  const [unavailable, setUnavailable] = useState([]);
  const [form, setForm] = useState({
    packageId: params.get("package") || "",
    eventDate: params.get("date") || "",
    guests: Number(params.get("guests")) || 40,
    venue: params.get("venue") || "",
    company: "", contactName: "", email: "", phone: "", notes: "",
  });
  const [error, setError] = useState(params.get("cancelled") ? "Payment was cancelled — your date hasn't been reserved yet." : "");
  const [submitting, setSubmitting] = useState(false);
  const [testMode, setTestMode] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/packages`).then(({ data }) => {
      setPackages(data.packages);
      setCurrency(data.currency);
      setTestMode(Boolean(data.testMode));
      setForm((f) => ({ ...f, packageId: f.packageId || data.packages[0]?.id || "" }));
    }).catch(() => setError("We couldn't load our experiences. Please refresh the page."));
    axios.get(`${API_URL}/api/bookings/availability`).then(({ data }) => setUnavailable(data.unavailable)).catch(() => {});
  }, []);

  const selected = packages.find((p) => p.id === form.packageId);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // simulate = true uses the test-mode endpoint, which books the date without Stripe.
  const startCheckout = async (simulate) => {
    if (!form.eventDate) return setError("Pick a date on the calendar to continue.");
    setError("");
    setSubmitting(true);
    try {
      const path = simulate ? "test-checkout" : "checkout";
      const { data } = await axios.post(`${API_URL}/api/bookings/${path}`, { ...form, guests: Number(form.guests) });
      window.location.assign(data.url); // Stripe's checkout page, or straight to the confirmation in test mode
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    startCheckout(false);
  };

  const handleSimulate = () => {
    // Uses the browser's own form check so required fields are filled in first.
    const formEl = document.getElementById("booking-form");
    if (formEl && !formEl.reportValidity()) return;
    startCheckout(true);
  };

  const input = "w-full rounded-xl border-0 bg-ivory/70 px-4 py-3 text-onyx ring-1 ring-black/10 placeholder:text-stone/70 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-ink";

  return (
    <div className="min-h-screen bg-gradient-to-b from-ivory via-ivory to-[#EFE7D8] font-sans text-onyx">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="font-display text-2xl tracking-wide text-emerald-ink">Maison Intrigue</Link>
        <span className="hidden sm:flex items-center gap-2 text-xs text-stone">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 1 1 8 0v4" /></svg>
          Secure checkout by Stripe
        </span>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        <div className="max-w-2xl pt-6 pb-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Reservations</p>
          <h1 className="font-display text-5xl sm:text-6xl leading-[1.05] text-emerald-ink">Reserve your evening.</h1>
          <p className="mt-4 text-lg text-onyx/60">Choose an experience and a date, then hold it with a deposit. The balance is invoiced once your event is curated.</p>
        </div>

        <form id="booking-form" onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <Step n="1" title="Experience">
              <div className="grid gap-3 sm:grid-cols-3">
                {packages.map((p) => {
                  const active = p.id === form.packageId;
                  return (
                    <button key={p.id} type="button" onClick={() => setForm({ ...form, packageId: p.id, guests: Math.min(form.guests, p.maxGuests) })}
                      aria-pressed={active}
                      className={`group rounded-2xl p-5 text-left transition-all duration-200 ring-1
                        ${active ? "bg-emerald-ink text-ivory ring-emerald-ink shadow-xl shadow-emerald-ink/20 -translate-y-0.5" : "bg-white ring-black/10 hover:ring-gold hover:-translate-y-0.5"}`}>
                      <p className={`font-display text-xl leading-tight ${active ? "text-ivory" : "text-emerald-ink"}`}>{p.name}</p>
                      <p className={`mt-3 text-xs ${active ? "text-ivory/70" : "text-stone"}`}>Up to {p.maxGuests} guests</p>
                      <p className={`mt-1 text-sm font-semibold ${active ? "text-gold" : "text-onyx"}`}>{money(p.depositAmount, currency)} deposit</p>
                    </button>
                  );
                })}
              </div>
            </Step>

            <Step n="2" title="Date">
              <AvailabilityCalendar value={form.eventDate} onChange={(eventDate) => setForm({ ...form, eventDate })} unavailable={unavailable} />
              <div className="mt-4 flex gap-4 text-xs text-stone">
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-emerald-ink" /> Selected</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-onyx/15" /> Reserved</span>
              </div>
            </Step>

            <Step n="3" title="Details">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name"><input name="contactName" autoComplete="name" value={form.contactName} onChange={update} className={input} required /></Field>
                <Field label="Company" optional><input name="company" autoComplete="organization" value={form.company} onChange={update} className={input} /></Field>
                <Field label="Email"><input type="email" name="email" autoComplete="email" value={form.email} onChange={update} className={input} required /></Field>
                <Field label="Phone" optional><input type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={update} className={input} /></Field>
                <Field label={`Guests${selected ? ` · max ${selected.maxGuests}` : ""}`}>
                  <input type="number" name="guests" min="1" max={selected?.maxGuests} value={form.guests} onChange={update} className={input} required />
                </Field>
                <Field label="Venue or destination" optional><input name="venue" value={form.venue} onChange={update} className={input} placeholder="e.g. Amalfi Coast" /></Field>
                <div className="sm:col-span-2">
                  <Field label="Anything we should know?" optional>
                    <textarea name="notes" rows="3" value={form.notes} onChange={update} className={input} placeholder="Occasion, dietary needs, theme ideas…" />
                  </Field>
                </div>
              </div>
            </Step>
          </div>

          {/* Summary */}
          <aside className="lg:sticky lg:top-8 h-fit rounded-3xl bg-onyx p-8 text-ivory shadow-2xl shadow-onyx/20">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Your reservation</p>
            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-ivory/50">Experience</dt><dd className="text-right">{selected?.name || "—"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ivory/50">Date</dt><dd className="text-right">{form.eventDate ? prettyDate(form.eventDate) : "Not chosen"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ivory/50">Guests</dt><dd>{form.guests || "—"}</dd></div>
            </dl>
            <div className="my-6 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
            <div className="flex items-end justify-between">
              <span className="text-ivory/60 text-sm">Due today</span>
              <span className="font-display text-4xl text-gold">{selected ? money(selected.depositAmount, currency) : "—"}</span>
            </div>

            {error && <p className="mt-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200 ring-1 ring-red-400/30" role="alert">{error}</p>}

            <button type="submit" disabled={submitting || !selected}
              className="mt-6 w-full rounded-full bg-gold py-4 font-semibold text-onyx transition hover:bg-[#D8BC86] hover:shadow-lg hover:shadow-gold/30 disabled:opacity-50">
              {submitting ? "Opening secure checkout…" : "Continue to payment"}
            </button>
            <p className="mt-4 text-center text-xs text-ivory/40">Cards are processed by Stripe. We never see or store your card details.</p>

            {testMode && (
              <div className="mt-6 rounded-2xl border border-dashed border-gold/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Test mode</p>
                <p className="mt-1 text-xs text-ivory/60">Books the date as if the deposit was paid. No card is charged. This button disappears once test mode is switched off.</p>
                <button type="button" onClick={handleSimulate} disabled={submitting || !selected}
                  className="mt-3 w-full rounded-full py-3 text-sm font-semibold text-gold ring-1 ring-gold/60 transition hover:bg-gold/10 disabled:opacity-50">
                  Simulate payment
                </button>
              </div>
            )}
          </aside>
        </form>
      </main>
    </div>
  );
}

export default BookingPage;
