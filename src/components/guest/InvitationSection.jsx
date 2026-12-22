import { useState } from "react";
import { Panel, Eyebrow, longDate, clock, calendarFile } from "./shared";

function InvitationSection({ portal, onRsvp }) {
  const { event, guest } = portal;
  const [dietary, setDietary] = useState(guest.dietary || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const where = [event.location, event.address].filter(Boolean).join(", ");

  const answer = async (rsvp) => {
    setSaving(true);
    setMessage("");
    try {
      await onRsvp({ rsvp, dietary });
      setMessage(rsvp === "attending" ? "Wonderful, we look forward to welcoming you." : "Thank you for letting us know. You'll be missed.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  const addToCalendar = () => {
    const url = calendarFile(event);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.name.replace(/[^\w\s-]/g, "").trim() || "event"}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-emerald-ink px-6 py-14 text-center text-ivory sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute inset-4 rounded-[20px] border border-gold/40" />
        <Eyebrow>You are invited</Eyebrow>
        <p className="mt-6 text-sm text-ivory/70">Dear {guest.firstName},</p>
        <h1 className="mx-auto mt-3 max-w-xl font-display text-5xl leading-[1.05] sm:text-6xl">{event.name}</h1>
        {event.date && <p className="mt-6 font-display text-2xl text-gold">{longDate(event.date)} · {clock(event.date)}</p>}
        {where && <p className="mt-2 text-ivory/70">{where}</p>}
        {guest.checkedIn && <p className="mx-auto mt-6 w-fit rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-onyx">✓ You&apos;re checked in. Enjoy your evening.</p>}
      </div>

      {event.welcomeMessage && (
        <Panel>
          <p className="whitespace-pre-line font-display text-2xl leading-relaxed text-emerald-ink">{event.welcomeMessage}</p>
        </Panel>
      )}

      <Panel>
        <Eyebrow>Your reply</Eyebrow>
        <h2 className="mt-2 font-display text-3xl text-emerald-ink">
          {guest.rsvp === "attending" ? "You're attending" : guest.rsvp === "declined" ? "You've declined" : "Will you join us?"}
        </h2>
        <label className="mt-5 block">
          <span className="mb-1.5 block text-sm font-medium text-onyx/80">Dietary needs or allergies <span className="font-normal text-stone">(optional)</span></span>
          <input value={dietary} onChange={(e) => setDietary(e.target.value)} maxLength={300} placeholder="e.g. Vegetarian, no shellfish"
            className="w-full rounded-xl border-0 bg-ivory/70 px-4 py-3 ring-1 ring-black/10 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-ink" />
        </label>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button type="button" disabled={saving} onClick={() => answer("attending")}
            className={`rounded-full py-3.5 font-semibold transition disabled:opacity-60 ${guest.rsvp === "attending" ? "bg-emerald-ink text-ivory" : "bg-gold text-onyx hover:bg-[#D8BC86]"}`}>
            {guest.rsvp === "attending" ? "✓ Attending · update" : "Joyfully accept"}
          </button>
          <button type="button" disabled={saving} onClick={() => answer("declined")}
            className={`rounded-full py-3.5 font-semibold ring-1 transition disabled:opacity-60 ${guest.rsvp === "declined" ? "bg-onyx/80 text-ivory ring-onyx/80" : "text-onyx/70 ring-black/15 hover:ring-onyx/40"}`}>
            {guest.rsvp === "declined" ? "Declined" : "Regretfully decline"}
          </button>
        </div>
        {message && <p className="mt-4 text-sm text-emerald-ink" role="status">{message}</p>}
      </Panel>

      <div className="grid gap-6 sm:grid-cols-2">
        <Panel>
          <Eyebrow>When</Eyebrow>
          <p className="mt-2 font-display text-2xl text-emerald-ink">{event.date ? longDate(event.date) : "Date to be confirmed"}</p>
          {event.date && <p className="text-onyx/60">From {clock(event.date)}</p>}
          {event.date && <button type="button" onClick={addToCalendar} className="mt-4 text-sm font-semibold text-emerald-ink hover:underline">Add to calendar →</button>}
        </Panel>
        <Panel>
          <Eyebrow>Where</Eyebrow>
          <p className="mt-2 font-display text-2xl text-emerald-ink">{event.location || "Venue to be confirmed"}</p>
          {event.address && <p className="text-onyx/60">{event.address}</p>}
          {where && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}`} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-semibold text-emerald-ink hover:underline">Open in maps →</a>}
        </Panel>
        {event.dressCode && (
          <Panel className="sm:col-span-2">
            <Eyebrow>Dress code</Eyebrow>
            <p className="mt-2 font-display text-2xl text-emerald-ink">{event.dressCode}</p>
          </Panel>
        )}
      </div>
    </div>
  );
}

export default InvitationSection;
