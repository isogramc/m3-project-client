import { useMemo, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Month calendar: past dates and dates with a paid deposit can't be picked.
// variant "light" sits on ivory/white, "dark" sits on emerald.
function AvailabilityCalendar({ value, onChange, unavailable = [], variant = "light" }) {
  const dark = variant === "dark";
  const [month, setMonth] = useState(() => {
    const d = value ? new Date(`${value}T00:00:00`) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const now = new Date();
  const today = toKey(now);
  const isCurrentMonth = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth();
  const days = useMemo(() => {
    const lead = (month.getDay() + 6) % 7; // weeks start on Monday
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);
  const shift = (delta) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));

  const nav = dark ? "text-ivory hover:bg-ivory/10" : "text-emerald-ink hover:bg-emerald-ink/5";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className={`font-display text-2xl ${dark ? "text-ivory" : "text-emerald-ink"}`}>
          {month.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </p>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" disabled={isCurrentMonth} onClick={() => shift(-1)}
            className={`grid size-9 place-items-center rounded-full disabled:opacity-30 ${nav}`}>←</button>
          <button type="button" aria-label="Next month" onClick={() => shift(1)}
            className={`grid size-9 place-items-center rounded-full ${nav}`}>→</button>
        </div>
      </div>
      <div className={`mb-2 grid grid-cols-7 text-center text-[11px] font-medium uppercase tracking-wider ${dark ? "text-ivory/50" : "text-stone"}`}>
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d, i) => {
          if (!d) return <span key={i} />;
          const key = toKey(d);
          const taken = unavailable.includes(key);
          const disabled = key <= today || taken;
          const selected = key === value;
          const tone = selected
            ? dark ? "bg-gold text-onyx shadow-lg shadow-gold/30 scale-105" : "bg-emerald-ink text-ivory shadow-lg shadow-emerald-ink/25 scale-105"
            : taken
              ? dark ? "text-ivory/25 line-through cursor-not-allowed" : "bg-onyx/[0.04] text-onyx/25 line-through cursor-not-allowed"
              : disabled
                ? dark ? "text-ivory/20 cursor-not-allowed" : "text-onyx/20 cursor-not-allowed"
                : dark ? "text-gold hover:bg-ivory/10" : "text-onyx hover:bg-gold/15 hover:text-emerald-ink";
          return (
            <button key={key} type="button" disabled={disabled} onClick={() => onChange(key)}
              title={taken ? "Already reserved" : undefined} aria-pressed={selected}
              className={`aspect-square rounded-2xl text-sm transition-all duration-150 ${tone}`}>
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default AvailabilityCalendar;
