import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;
const money = (cents, currency) =>
  cents == null ? null : new Intl.NumberFormat(undefined, { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
const longDate = (d) => new Date(d).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Card({ title, children, className = "", titleClassName = "text-onyx/60" }) {
  return (
    <section className={`rounded-3xl bg-white/80 p-6 ring-1 ring-black/5 shadow-[0_8px_32px_rgba(15,59,46,0.06)] sm:p-8 ${className}`}>
      {title && <h2 className={`mb-5 text-xs font-semibold uppercase tracking-[0.2em] ${titleClassName}`}>{title}</h2>}
      {children}
    </section>
  );
}

// The client's private booking page, opened from the link in their confirmation email. No account needed.
function MyBookingPage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [list, setList] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const api = useCallback(
    (method, path, body) => axios({ method, url: `${API_URL}/api/client${path}`, data: body, headers: { "X-Client-Token": token } }),
    [token]
  );

  useEffect(() => {
    api("get", "/booking")
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.message || "We couldn't open your booking. Please try again later."));
  }, [api]);

  const addGuests = async (e) => {
    e.preventDefault();
    setNotice("");
    setSaving(true);
    try {
      const { data: res } = await api("post", "/booking/guests", { list });
      setData(res);
      setList("");
      const skipped = res.skipped?.length ? ` ${res.skipped.length} skipped (no email or already on the list).` : "";
      setNotice(`Added ${res.added} guest${res.added === 1 ? "" : "s"}.${skipped}`);
    } catch (err) {
      setNotice(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const removeGuest = async (id) => {
    try {
      const { data: res } = await api("delete", `/booking/guests/${id}`);
      setData(res);
    } catch (err) {
      setNotice(err.response?.data?.message || "Could not remove that guest.");
    }
  };

  const shell = (children) => (
    <div className="min-h-screen bg-gradient-to-b from-ivory to-[#EFE7D8] font-sans text-onyx">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <Link to="/" className="font-display text-2xl uppercase tracking-[0.08em] text-emerald-ink">Maison Intrigue</Link>
        <span className="text-xs text-stone">Private booking page</span>
      </header>
      <main className="mx-auto max-w-5xl px-6 pb-24">{children}</main>
    </div>
  );

  if (error) return shell(<Card><p className="font-display text-3xl text-emerald-ink">Link not available</p><p className="mt-2 text-onyx/60">{error}</p></Card>);
  if (!data) return shell(<p className="pt-10 text-onyx/60">Opening your booking…</p>);

  const { booking, planner, event, rsvps, guestList } = data;
  const waiting = guestList.filter((g) => !g.invited).length;

  return shell(
    <>
      <div className="max-w-2xl pb-10 pt-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{booking.company || "Your reservation"}</p>
        <h1 className="font-display text-5xl leading-[1.05] text-emerald-ink">{event?.name || booking.packageName}</h1>
        <p className="mt-3 text-lg text-onyx/60">{longDate(booking.eventDate)}</p>
        {booking.status === "cancelled" && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">This booking has been cancelled.</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card title="Your guest list">
            <p className="mb-4 text-sm text-onyx/60">
              Add the people you&apos;d like to invite. Your planner checks the list, then sends each guest a personal invitation.
            </p>
            <form onSubmit={addGuests} className="space-y-3">
              <textarea value={list} onChange={(e) => setList(e.target.value)} rows={4} required
                placeholder={"Anna de Vries <anna@company.com>\nBram Jansen, bram@company.com\nchloe@company.com"}
                className="w-full rounded-xl border-0 bg-ivory/70 px-4 py-3 font-mono text-sm ring-1 ring-black/10 placeholder:text-stone/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-ink" />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-stone">One guest per line: a name and an email, or just an email. You can paste from a spreadsheet.</span>
                <button type="submit" disabled={saving || booking.status === "cancelled"} className="rounded-full bg-emerald-ink px-6 py-2.5 text-sm font-semibold text-ivory hover:bg-emerald-soft disabled:opacity-60">
                  {saving ? "Adding…" : "Add guests"}
                </button>
              </div>
            </form>
            {notice && <p className="mt-3 text-sm text-emerald-ink" role="status">{notice}</p>}

            {guestList.length > 0 && (
              <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-black/5">
                <div className="flex justify-between bg-ivory/80 px-4 py-2 text-xs text-stone">
                  <span>{guestList.length} guest{guestList.length === 1 ? "" : "s"}</span>
                  <span>{waiting ? `${waiting} waiting for your planner` : "All passed to your planner"}</span>
                </div>
                <ul className="divide-y divide-black/5 bg-white">
                  {guestList.map((g) => (
                    <li key={g._id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                      <span className="min-w-0">
                        <span className="font-medium">{g.firstName} {g.lastName}</span>
                        <span className="block truncate text-xs text-stone">{g.email}</span>
                      </span>
                      {g.invited ? (
                        <span className="shrink-0 rounded-full bg-emerald-ink/10 px-3 py-1 text-xs text-emerald-ink">With your planner</span>
                      ) : (
                        <button type="button" onClick={() => removeGuest(g._id)} className="shrink-0 text-xs text-stone hover:text-red-700">Remove</button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        </div>

        <aside className="space-y-6">
          <Card title="Reservation">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-stone">Experience</dt><dd className="text-right">{booking.packageName}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-stone">Guests</dt><dd>{booking.guests}</dd></div>
              {(event?.location || booking.venue) && <div className="flex justify-between gap-4"><dt className="text-stone">Venue</dt><dd className="text-right">{event?.location || booking.venue}</dd></div>}
              {event?.dressCode && <div className="flex justify-between gap-4"><dt className="text-stone">Dress code</dt><dd className="text-right">{event.dressCode}</dd></div>}
              <div className="flex justify-between gap-4"><dt className="text-stone">Deposit paid</dt><dd>{money(booking.depositAmount, booking.currency)}</dd></div>
              <div className="flex justify-between gap-4 border-t border-black/5 pt-3">
                <dt className="text-stone">Balance due</dt>
                <dd className="font-semibold">{booking.balanceAmount == null ? "Your planner will confirm" : money(booking.balanceAmount, booking.currency)}</dd>
              </div>
            </dl>
          </Card>

          {rsvps && (
            <Card title="RSVPs">
              <div className="grid grid-cols-3 text-center">
                {[["Attending", rsvps.attending], ["Waiting", rsvps.pending], ["Declined", rsvps.declined]].map(([label, n]) => (
                  <div key={label}><p className="font-display text-3xl text-emerald-ink">{n}</p><p className="text-xs text-stone">{label}</p></div>
                ))}
              </div>
            </Card>
          )}

          <Card title="Your planner" className="!bg-emerald-ink text-ivory ring-0" titleClassName="text-gold">
            {planner ? (
              <>
                <p className="font-display text-2xl">{planner.name}</p>
                <a href={`mailto:${planner.email}`} className="mt-1 block text-sm text-gold hover:underline">{planner.email}</a>
              </>
            ) : (
              <p className="text-sm text-ivory/70">Your dedicated planner will be in touch within one working day.</p>
            )}
          </Card>
        </aside>
      </div>
    </>
  );
}

export default MyBookingPage;
