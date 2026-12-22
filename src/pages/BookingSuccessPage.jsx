import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

function BookingSuccessPage() {
  const [params] = useSearchParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const sessionId = params.get("session_id");
    if (!sessionId) return setError("No booking found.");
    let tries = 0;
    // The webhook can arrive a moment after the redirect, so check a few times.
    const load = () =>
      axios.get(`${API_URL}/api/bookings/session/${sessionId}`)
        .then(({ data }) => {
          setBooking(data);
          if (data.status === "pending_payment" && ++tries < 5) setTimeout(load, 2000);
        })
        .catch(() => setError("We couldn't load your booking. Check your email for the receipt."));
    load();
  }, [params]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-ivory to-[#EFE7D8] font-sans flex items-center justify-center px-6">
      <div className="max-w-lg w-full rounded-3xl bg-white p-10 text-center ring-1 ring-black/5 shadow-[0_8px_40px_rgba(15,59,46,0.08)]">
        <p className="font-display text-xl text-emerald-ink mb-8">Maison Intrigue</p>
        {error && <p className="text-onyx/60">{error}</p>}
        {!error && !booking && <p className="text-onyx/60">Confirming your booking…</p>}
        {booking && (
          <>
            {params.get("test") && (
              <p className="mb-6 rounded-xl border border-dashed border-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-gold">Test booking — no payment was taken</p>
            )}
            <div className="mx-auto mb-6 grid size-14 place-items-center rounded-full bg-emerald-ink text-gold text-2xl">✓</div>
            <h1 className="font-display text-4xl text-emerald-ink mb-3">
              {booking.status === "deposit_paid" ? "Your date is reserved" : "Payment received — confirming"}
            </h1>
            <p className="text-onyx/60 leading-relaxed mb-8">
              {booking.packageName} on {new Date(booking.eventDate).toLocaleDateString(undefined, { dateStyle: "long", timeZone: "UTC" })} for {booking.guests} guests.
              We’ve emailed you a private link to your booking page, where you can add your guest list. Our team will be in touch to begin curating your evening.
            </p>
          </>
        )}
        <Link to="/" className="inline-block rounded-full bg-emerald-ink px-6 py-3 text-sm font-semibold text-ivory hover:bg-emerald-soft">Back to home</Link>
      </div>
    </div>
  );
}

export default BookingSuccessPage;
