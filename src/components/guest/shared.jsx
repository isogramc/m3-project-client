// Small helpers shared by the guest portal's sections.
export const longDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "");
export const clock = (d) => (d ? new Date(d).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "");

export function Panel({ children, className = "", dark }) {
  return (
    <section className={`rounded-3xl p-6 sm:p-8 ${dark ? "bg-emerald-ink text-ivory" : "bg-white ring-1 ring-black/5 shadow-[0_8px_32px_rgba(15,59,46,0.06)]"} ${className}`}>
      {children}
    </section>
  );
}

export const Eyebrow = ({ children, className = "" }) => (
  <p className={`text-[11px] font-semibold uppercase tracking-[0.25em] text-gold ${className}`}>{children}</p>
);

// A calendar file (.ics) the guest can open to add the event to their own calendar.
export function calendarFile(event) {
  if (!event.date) return null;
  const start = new Date(event.date);
  const end = new Date(start.getTime() + 4 * 3600 * 1000);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s) => String(s || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Maison Intrigue//Guest portal//EN", "BEGIN:VEVENT",
    `UID:${fmt(start)}-${Math.random().toString(36).slice(2)}@maisonintrigue`,
    `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(event.name)}`,
    `LOCATION:${esc([event.location, event.address].filter(Boolean).join(", "))}`,
    `DESCRIPTION:${esc([event.dressCode && `Dress code: ${event.dressCode}`, "Your invitation: " + window.location.href].filter(Boolean).join("\n"))}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
}
