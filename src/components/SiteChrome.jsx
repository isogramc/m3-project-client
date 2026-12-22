import { Link } from "react-router-dom";

// Header and footer for public pages other than the home page (which has its own transparent header).
export function SiteHeader() {
  return (
    <header className="border-b border-black/5 bg-ivory/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <Link to="/" className="font-display text-2xl uppercase tracking-[0.08em] text-emerald-ink">Maison Intrigue</Link>
        <div className="flex items-center gap-8 text-sm">
          <Link to="/#experiences" className="hidden text-onyx/70 hover:text-emerald-ink sm:inline">Experiences</Link>
          <Link to="/#venues" className="hidden text-onyx/70 hover:text-emerald-ink sm:inline">Venues</Link>
          <Link to="/journal" className="text-onyx/70 hover:text-emerald-ink">Journal</Link>
          <Link to="/book" className="rounded-full bg-gold px-6 py-2.5 font-semibold text-onyx hover:bg-[#D8BC86]">Book</Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-emerald-ink py-10 text-sm text-ivory/50">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 lg:px-10">
        <p><span className="font-display text-lg text-ivory">Maison Intrigue</span> · Bespoke corporate events at the world&apos;s most exclusive venues.</p>
        <div className="flex gap-6"><a href="mailto:hello@maisonintrigue.com" className="hover:text-ivory">hello@maisonintrigue.com</a><Link to="/login" className="hover:text-ivory">Staff login</Link></div>
      </div>
    </footer>
  );
}
