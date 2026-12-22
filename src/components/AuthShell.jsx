import { Link } from "react-router-dom";

// Shared layout for login, signup and password recovery pages.
export const authInput =
  "w-full rounded-xl border-0 bg-ivory/70 px-4 py-3 text-onyx ring-1 ring-black/10 placeholder:text-stone/70 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-ink";
export const authButton =
  "w-full rounded-full bg-emerald-ink py-3.5 font-semibold text-ivory transition hover:bg-emerald-soft disabled:opacity-60";

function AuthShell({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-ivory to-[#EFE7D8] font-sans text-onyx">
      <header className="mx-auto flex max-w-6xl items-center px-6 py-6">
        <Link to="/" className="font-display text-2xl uppercase tracking-[0.08em] text-emerald-ink">Maison Intrigue</Link>
      </header>
      <main className="mx-auto flex max-w-md flex-col px-6 pb-24 pt-8">
        {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>}
        <h1 className="font-display text-5xl leading-[1.05] text-emerald-ink">{title}</h1>
        {subtitle && <p className="mt-3 text-onyx/60">{subtitle}</p>}
        <div className="mt-8 rounded-3xl bg-white/80 p-6 ring-1 ring-black/5 shadow-[0_8px_32px_rgba(15,59,46,0.06)] sm:p-8">
          {children}
        </div>
        {footer && <div className="mt-6 text-center text-sm text-onyx/60">{footer}</div>}
      </main>
    </div>
  );
}

export default AuthShell;
