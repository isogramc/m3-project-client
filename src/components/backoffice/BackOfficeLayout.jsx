import { useContext, useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { AuthContext } from "../../context/auth.context";
import AuthShell from "../AuthShell";

const NAV = [
  { to: "/dashboard", label: "Overview", end: true },
  { to: "/dashboard/events", label: "Events" },
  { to: "/dashboard/bookings", label: "Bookings", admin: true },
  { to: "/dashboard/journal", label: "Journal" },
  { to: "/dashboard/staff", label: "Staff", admin: true },
];

// The staff back office: a sidebar on large screens, a top bar with a menu on small ones.
function BackOfficeLayout() {
  const { user, logOutUser } = useContext(AuthContext);
  const [open, setOpen] = useState(false);

  if (user?.role === "pending") {
    return (
      <AuthShell eyebrow="Staff area" title="Almost there." subtitle={`Thanks, ${user.name}. An admin needs to approve your account before you can see events.`}>
        <p className="text-sm text-onyx/60">You&apos;ll have access as soon as you&apos;re approved. Just refresh this page.</p>
        <button type="button" onClick={logOutUser} className="mt-4 text-sm font-semibold text-emerald-ink hover:underline">Log out</button>
      </AuthShell>
    );
  }

  const isAdmin = user?.role === "admin";
  const links = NAV.filter((n) => !n.admin || isAdmin);
  const linkClass = ({ isActive }) =>
    `block rounded-xl px-4 py-2.5 text-sm transition ${isActive ? "bg-ivory/10 text-ivory font-semibold" : "text-ivory/65 hover:bg-ivory/5 hover:text-ivory"}`;

  const nav = (
    <nav className="space-y-1">
      {links.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkClass} onClick={() => setOpen(false)}>{n.label}</NavLink>)}
    </nav>
  );
  const account = (
    <div className="border-t border-ivory/10 pt-4 text-sm">
      <p className="text-ivory">{user?.name}</p>
      <p className="text-xs capitalize text-gold">{user?.role}</p>
      <div className="mt-3 flex gap-4 text-xs text-ivory/60">
        <Link to="/" className="hover:text-ivory">View site</Link>
        <button type="button" onClick={logOutUser} className="hover:text-ivory">Log out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory font-sans text-onyx lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-emerald-ink p-5 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div>
          <Link to="/dashboard" className="mb-8 block px-4 font-display text-xl uppercase tracking-[0.1em] text-ivory">Maison Intrigue</Link>
          <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">Back office</p>
          {nav}
        </div>
        {account}
      </aside>

      <header className="flex items-center justify-between bg-emerald-ink px-5 py-4 lg:hidden">
        <Link to="/dashboard" className="font-display text-lg uppercase tracking-[0.1em] text-ivory">Maison Intrigue</Link>
        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="text-ivory">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}</svg>
        </button>
      </header>
      {open && <div className="space-y-4 bg-emerald-ink px-5 pb-5 lg:hidden">{nav}{account}</div>}

      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl"><Outlet /></div>
      </main>
    </div>
  );
}

export default BackOfficeLayout;
