// Shared building blocks for the back office.
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

const API = `${import.meta.env.VITE_API_URL}/api`;

// api("get", "/manage/events") — the login token is added by the interceptor in main.jsx
export const api = (method, path, data) => axios({ method, url: `${API}${path}`, data }).then((r) => r.data);
export const errorText = (err, fallback = "Something went wrong. Please try again.") => err?.response?.data?.message || fallback;

// Loads data on mount and whenever deps change; returns { data, error, loading, reload, setData }.
export function useLoad(path, deps = []) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const reload = useCallback(() => {
    if (!path) return Promise.resolve();
    return api("get", path)
      .then((data) => setState({ data, error: "", loading: false }))
      .catch((err) => setState((s) => ({ ...s, error: errorText(err, "Could not load this page."), loading: false })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload, setData: (fn) => setState((s) => ({ ...s, data: typeof fn === "function" ? fn(s.data) : fn })) };
}

export const formatDate = (d, opts = { day: "numeric", month: "short", year: "numeric" }) => (d ? new Date(d).toLocaleDateString(undefined, opts) : "—");
export const formatDateTime = (d) => (d ? new Date(d).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
export const money = (cents, currency = "usd") => (cents == null ? "—" : new Intl.NumberFormat(undefined, { style: "currency", currency: currency.toUpperCase() }).format(cents / 100));
// <input type="datetime-local"> wants local time without a zone
export const toInputDateTime = (d) => {
  if (!d) return "";
  const x = new Date(d);
  const pad = (n) => String(n).padStart(2, "0");
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
};
export const fromInputDateTime = (v) => (v ? new Date(v).toISOString() : null);

export const inputClass =
  "w-full rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm text-onyx ring-1 ring-black/10 placeholder:text-stone/70 transition focus:outline-none focus:ring-2 focus:ring-emerald-ink disabled:bg-ivory/60 disabled:text-onyx/60";

export function Field({ label, hint, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-onyx/60">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone">{hint}</span>}
    </label>
  );
}

const BUTTONS = {
  primary: "bg-emerald-ink text-ivory hover:bg-emerald-soft",
  gold: "bg-gold text-onyx hover:bg-[#D8BC86]",
  ghost: "bg-white text-emerald-ink ring-1 ring-black/10 hover:ring-emerald-ink/40",
  danger: "bg-white text-red-700 ring-1 ring-red-200 hover:bg-red-50",
};
export function Button({ variant = "primary", className = "", ...props }) {
  return <button type="button" {...props} className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${BUTTONS[variant]} ${className}`} />;
}

export function Card({ title, actions, children, className = "" }) {
  return (
    <section className={`rounded-2xl bg-white p-5 ring-1 ring-black/5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="font-display text-2xl text-emerald-ink">{title}</h2>}
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

const BADGES = {
  green: "bg-emerald-ink/10 text-emerald-ink", gold: "bg-gold/20 text-[#7a5e2c]", gray: "bg-onyx/5 text-onyx/60",
  red: "bg-red-50 text-red-700", blue: "bg-sky-50 text-sky-800",
};
export const Badge = ({ tone = "gray", children }) => <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGES[tone]}`}>{children}</span>;

export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>}
        <h1 className="font-display text-4xl leading-tight text-emerald-ink sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 text-onyx/60">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Notice({ tone = "green", children, onClose }) {
  if (!children) return null;
  const cls = tone === "red" ? "bg-red-50 text-red-700 ring-red-200" : "bg-emerald-ink/5 text-emerald-ink ring-emerald-ink/15";
  return (
    <div className={`mb-4 flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm ring-1 ${cls}`} role={tone === "red" ? "alert" : "status"}>
      <span>{children}</span>
      {onClose && <button type="button" onClick={onClose} aria-label="Dismiss" className="opacity-60 hover:opacity-100">×</button>}
    </div>
  );
}

export const Empty = ({ children }) => <p className="rounded-xl bg-ivory/60 px-4 py-6 text-center text-sm text-stone">{children}</p>;
export const Loading = () => <p className="py-10 text-center text-sm text-stone">Loading…</p>;

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <label className={`inline-flex items-center gap-3 text-sm ${disabled ? "opacity-60" : "cursor-pointer"}`}>
      <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-emerald-ink" : "bg-onyx/20"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
      {label}
    </label>
  );
}
