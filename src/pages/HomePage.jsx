import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/auth.context";
import AvailabilityCalendar from "../components/AvailabilityCalendar";

const API_URL = import.meta.env.VITE_API_URL;

// Venue and experience photography lives in /public/images (AI-generated in Canva).
const IMG = {
  amalfi: "/images/amalfi.jpg",
  paris: "/images/paris-ballroom.jpg",
  sahara: "/images/sahara.jpg",
  maldives: "/images/maldives.jpg",
  mystery: "/images/mystery-soiree.jpg",
};

const CLIENTS = ["Halcyon & Vane", "Aurelle Group", "Northbridge Capital", "Meridian Pharma", "Solenne Hotels", "Corvin Maritime"];

const EXPERIENCES = [
  { id: "executive-gala", title: "Executive Galas", text: "Black-tie dinners and awards nights, choreographed from arrival to the final toast.", from: "From £18,000", img: IMG.paris },
  { id: "leadership-retreat", title: "Leadership Retreats", text: "Off-site programmes in private lodges, with considered agendas and quiet time to think.", from: "From £42,000", img: IMG.sahara },
  { id: "mystery-soiree", title: "Immersive Mystery Soirées", text: "Theatrical whodunits in which your guests become the cast, with live actors and bespoke scenography.", from: "From £24,000", img: IMG.mystery },
];

const VENUES = [
  { place: "Paris", name: "Parisian art-deco ballroom", img: IMG.paris, span: "md:col-span-7" },
  { place: "Maldives", name: "Overwater pavilion", img: IMG.maldives, span: "md:col-span-5" },
  { place: "Sahara", name: "Desert camp", img: IMG.sahara, span: "md:col-span-5" },
  { place: "Amalfi Coast", name: "Clifftop villa terrace", img: IMG.amalfi, span: "md:col-span-7" },
];

const STEPS = [
  { n: "I", title: "Brief", text: "Tell us the outcome you want, the audience and the mood. A dedicated producer calls within one working day." },
  { n: "II", title: "Curate", text: "We shortlist venues, talent and experiences, then present one considered proposal with fixed costs." },
  { n: "III", title: "Stage", text: "Our team builds, rehearses and runs every detail, so you are free to be the most talked-about host in the room." },
];

// A photo with a rich emerald fallback, so the layout holds before images are added.
function Photo({ src, alt, className = "", imgClassName = "" }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-emerald-soft via-emerald-ink to-onyx ${className}`}>
      {!failed && (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`} />
      )}
    </div>
  );
}

function Eyebrow({ children, light }) {
  return <p className={`mb-4 text-xs font-semibold uppercase tracking-[0.25em] ${light ? "text-gold" : "text-gold"}`}>{children}</p>;
}

function NavBar() {
  const { isLoggedIn, logOutUser } = useContext(AuthContext);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || open;
  const links = [
    ["Experiences", "#experiences"],
    ["Venues", "#venues"],
    ["Corporate", "#how-it-works"],
    ["Journal", "/journal"],
  ];
  const linkTone = solid ? "text-onyx/70 hover:text-emerald-ink" : "text-ivory/80 hover:text-ivory";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${solid ? "bg-ivory/90 backdrop-blur-md shadow-[0_1px_0_rgba(0,0,0,0.06)]" : "bg-transparent"}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <Link to="/" className={`font-display text-2xl tracking-[0.08em] uppercase transition-colors ${solid ? "text-emerald-ink" : "text-ivory"}`}>
          Maison Intrigue
        </Link>

        <div className="hidden items-center gap-9 md:flex">
          {links.map(([label, href]) =>
            href.startsWith("#")
              ? <a key={label} href={href} className={`text-sm transition-colors ${linkTone}`}>{label}</a>
              : <Link key={label} to={href} className={`text-sm transition-colors ${linkTone}`}>{label}</Link>
          )}
          {isLoggedIn ? (
            <>
              <Link to="/dashboard" className={`text-sm transition-colors ${linkTone}`}>Dashboard</Link>
              <button type="button" onClick={logOutUser} className={`text-sm transition-colors ${linkTone}`}>Log out</button>
            </>
          ) : null}
          <Link to="/book" className="rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-onyx transition hover:bg-[#D8BC86] hover:shadow-lg hover:shadow-gold/30">
            Book
          </Link>
        </div>

        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}
          className={`md:hidden grid size-10 place-items-center rounded-full ${solid ? "text-emerald-ink" : "text-ivory"}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-black/5 bg-ivory px-6 pb-6">
          {links.map(([label, href]) =>
            href.startsWith("#")
              ? <a key={label} href={href} onClick={() => setOpen(false)} className="block py-3 text-onyx/80">{label}</a>
              : <Link key={label} to={href} className="block py-3 text-onyx/80">{label}</Link>
          )}
          {isLoggedIn && <Link to="/dashboard" className="block py-3 text-onyx/80">Dashboard</Link>}
          <Link to="/book" className="mt-3 block rounded-full bg-emerald-ink py-3 text-center font-semibold text-ivory">Book</Link>
        </div>
      )}
    </header>
  );
}

function QuickBooking() {
  const navigate = useNavigate();
  const [unavailable, setUnavailable] = useState([]);
  const [packages, setPackages] = useState(EXPERIENCES.map(({ id, title }) => ({ id, name: title })));
  const [form, setForm] = useState({ date: "", venue: "", guests: "", package: "" });

  useEffect(() => {
    if (!API_URL) return;
    axios.get(`${API_URL}/api/bookings/availability`).then(({ data }) => setUnavailable(data.unavailable)).catch(() => {});
    axios.get(`${API_URL}/api/packages`).then(({ data }) => data.packages?.length && setPackages(data.packages)).catch(() => {});
  }, []);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const q = new URLSearchParams(Object.entries(form).filter(([, v]) => v));
    navigate(`/book?${q}`);
  };

  const field = "w-full rounded-xl border-0 bg-ivory/[0.06] px-4 py-3 text-ivory ring-1 ring-ivory/15 placeholder:text-ivory/40 focus:outline-none focus:ring-2 focus:ring-gold [&>option]:text-onyx";
  const label = "mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory/50";

  return (
    <section id="reserve" className="bg-emerald-ink py-24 text-ivory lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Eyebrow>Check your date</Eyebrow>
        <h2 className="font-display text-5xl leading-tight lg:text-6xl">Reserve your date</h2>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div className="rounded-3xl bg-ivory/[0.04] p-6 ring-1 ring-ivory/10 sm:p-8">
            <AvailabilityCalendar variant="dark" value={form.date} onChange={(date) => setForm({ ...form, date })} unavailable={unavailable} />
            <p className="mt-6 text-sm text-ivory/50">
              Gold dates are open. Struck-through dates are reserved.
              {form.date && <> Selected: <span className="text-gold">{new Date(`${form.date}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long" })}</span>.</>}
            </p>
          </div>

          <form onSubmit={submit} className="flex flex-col">
            <h3 className="font-display text-3xl">Booking details</h3>
            <div className="mt-8 space-y-5">
              <div>
                <span className={label}>Date</span>
                <p className={`${field} ${form.date ? "" : "text-ivory/40"}`}>
                  {form.date ? new Date(`${form.date}T00:00:00`).toLocaleDateString(undefined, { dateStyle: "full" }) : "Select a date on the calendar"}
                </p>
              </div>
              <label className="block"><span className={label}>Venue</span>
                <select name="venue" value={form.venue} onChange={update} className={field}>
                  <option value="">Select a venue</option>
                  {VENUES.map((v) => <option key={v.name} value={v.place}>{v.place} — {v.name}</option>)}
                  <option value="Other">Somewhere else</option>
                </select>
              </label>
              <label className="block"><span className={label}>Guests</span>
                <input type="number" min="1" name="guests" value={form.guests} onChange={update} placeholder="Number of guests" className={field} />
              </label>
              <label className="block"><span className={label}>Event type</span>
                <select name="package" value={form.package} onChange={update} className={field}>
                  <option value="">Select an event type</option>
                  {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
            </div>
            <button type="submit" className="mt-8 rounded-full bg-gold py-4 font-semibold text-onyx transition hover:bg-[#D8BC86] hover:shadow-lg hover:shadow-gold/30">
              Reserve with deposit
            </button>
            <div className="mt-4 flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.18em] text-ivory/40">
              <span>Payments secured by card</span>
              <span className="flex gap-2">
                {["Visa", "Mastercard", "Amex"].map((c) => (
                  <span key={c} className="rounded-md px-2 py-1 ring-1 ring-ivory/15 text-ivory/60 normal-case tracking-normal">{c}</span>
                ))}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  return (
    <div className="bg-ivory font-sans text-onyx">
      <NavBar />

      {/* Hero */}
      <section className="relative flex min-h-[92vh] items-end">
        <Photo src={IMG.amalfi} alt="Clifftop villa terrace on the Amalfi Coast set for an evening reception" className="!absolute inset-0" imgClassName="scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-onyx/85 via-onyx/30 to-onyx/40" />
        <div className="relative mx-auto w-full max-w-7xl px-6 pb-20 pt-40 lg:px-10 lg:pb-28">
          <Eyebrow>Bespoke corporate events</Eyebrow>
          <h1 className="max-w-4xl font-display text-6xl leading-[0.98] text-ivory sm:text-7xl lg:text-8xl">
            Extraordinary evenings,<br /><em className="font-normal">impeccably staged.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ivory/75">Bespoke corporate events at the world's most exclusive venues.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a href="#reserve" className="rounded-full bg-gold px-8 py-4 font-semibold text-onyx transition hover:bg-[#D8BC86] hover:shadow-xl hover:shadow-gold/30">
              Check availability
            </a>
            <a href="#experiences" className="rounded-full px-8 py-4 font-semibold text-ivory ring-1 ring-ivory/40 transition hover:bg-ivory/10">
              Explore experiences
            </a>
          </div>
        </div>
      </section>

      {/* Trusted by */}
      <section className="border-b border-black/5 py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-stone">Trusted by the world's most discerning companies</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
            {CLIENTS.map((c) => <span key={c} className="font-display text-xl italic text-onyx/45 sm:text-2xl">{c}</span>)}
          </div>
        </div>
      </section>

      {/* Signature experiences */}
      <section id="experiences" className="scroll-mt-20 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-5xl leading-tight text-emerald-ink lg:text-6xl">Signature Experiences</h2>
            <p className="mt-4 text-lg text-onyx/60">Three formats, each staged from first brief to final curtain.</p>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {EXPERIENCES.map((x) => (
              <Link key={x.id} to={`/book?package=${x.id}`}
                className="group overflow-hidden rounded-3xl bg-white ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(15,59,46,0.12)]">
                <Photo src={x.img} alt={x.title} className="aspect-[4/3]" imgClassName="transition duration-700 group-hover:scale-105" />
                <div className="p-7">
                  <h3 className="font-display text-3xl text-emerald-ink">{x.title}</h3>
                  <p className="mt-3 leading-relaxed text-onyx/60">{x.text}</p>
                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gold">{x.from}</span>
                    <span className="text-sm text-emerald-ink opacity-0 transition group-hover:opacity-100">Reserve →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Venues */}
      <section id="venues" className="scroll-mt-20 bg-onyx py-24 text-ivory lg:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Eyebrow>The collection</Eyebrow>
          <h2 className="font-display text-5xl leading-tight lg:text-6xl">Our Venues</h2>
          <p className="mt-4 text-lg text-ivory/60">Four stages, each reserved exclusively for your event.</p>
          <div className="mt-14 grid gap-5 md:grid-cols-12">
            {VENUES.map((v) => (
              <Link key={v.name} to={`/book?venue=${encodeURIComponent(v.place)}`}
                className={`group relative block h-80 overflow-hidden rounded-3xl lg:h-[26rem] ${v.span}`}>
                <Photo src={v.img} alt={v.name} className="!absolute inset-0" imgClassName="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-onyx/80 via-onyx/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">{v.place}</p>
                  <p className="mt-2 font-display text-3xl">{v.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <QuickBooking />

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="font-display text-5xl leading-tight text-emerald-ink lg:text-6xl">Three quiet steps to a flawless evening</h2>
          </div>
          <div className="mt-16 grid gap-12 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="border-t border-gold/50 pt-8">
                <p className="font-display text-6xl text-gold">{s.n}</p>
                <h3 className="mt-4 font-display text-3xl text-emerald-ink">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-onyx/60">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="bg-onyx py-24 text-ivory lg:py-32">
        <figure className="mx-auto max-w-4xl px-6 text-center">
          <blockquote className="font-display text-3xl italic leading-snug sm:text-4xl lg:text-5xl">
            “Maison Intrigue turned our leadership gathering into the evening our executives still talk about. Nothing was left to chance, and nothing was ever visible.”
          </blockquote>
          <figcaption className="mt-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Chief Executive, Private Banking Group</p>
            <p className="mt-2 text-sm text-ivory/50">Client of six corporate summits</p>
          </figcaption>
        </figure>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-ink pt-20 pb-10 text-ivory">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-[2fr_1fr_1fr] lg:px-10">
          <div>
            <p className="font-display text-3xl">Maison Intrigue</p>
            <p className="mt-3 max-w-sm text-ivory/60">Bespoke corporate events at the world's most exclusive venues.</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Explore</p>
            <ul className="mt-5 space-y-3 text-ivory/70">
              <li><a href="#experiences" className="hover:text-ivory">Experiences</a></li>
              <li><a href="#venues" className="hover:text-ivory">Venues</a></li>
              <li><a href="#how-it-works" className="hover:text-ivory">Corporate</a></li>
              <li><Link to="/journal" className="hover:text-ivory">Journal</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Contact</p>
            <ul className="mt-5 space-y-3 text-ivory/70">
              <li><a href="mailto:hello@maisonintrigue.com" className="hover:text-ivory">hello@maisonintrigue.com</a></li>
              <li>Private enquiries by appointment</li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-16 flex max-w-7xl flex-wrap justify-between gap-4 border-t border-ivory/10 px-6 pt-8 text-sm text-ivory/40 lg:px-10">
          <p>© {new Date().getFullYear()} Maison Intrigue. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-ivory">Privacy and terms</a>
            {/* Accounts are for Maison Intrigue staff; clients use the private link in their confirmation email. */}
            <Link to="/login" className="hover:text-ivory">Staff login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
