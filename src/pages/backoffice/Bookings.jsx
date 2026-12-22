import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/auth.context";
import { api, errorText, useLoad, PageHeader, Card, Badge, Button, Notice, Loading, Empty, formatDate, formatDateTime, money, inputClass } from "../../components/backoffice/ui";

function BookingCard({ b, staff, onChanged, setNotice }) {
  const navigate = useNavigate();
  const [balance, setBalance] = useState(b.balanceAmount == null ? "" : String(b.balanceAmount / 100));
  const [busy, setBusy] = useState(false);
  const isTest = /TEST BOOKING/.test(b.notes || "");

  const save = async (patch, msg) => {
    setBusy(true);
    try { await api("put", `/manage/bookings/${b._id}`, patch); setNotice({ text: msg, tone: "green" }); onChanged(); }
    catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
    finally { setBusy(false); }
  };
  const createEvent = async () => {
    setBusy(true);
    try { const ev = await api("post", `/manage/bookings/${b._id}/create-event`); navigate(`/dashboard/events/${ev._id}`); }
    catch (err) { setNotice({ text: errorText(err), tone: "red" }); setBusy(false); }
  };
  const resendLink = async () => {
    if (!window.confirm(`Email ${b.email} a new booking link? Their old link will stop working.`)) return;
    setBusy(true);
    try { const r = await api("post", `/manage/bookings/${b._id}/client-link`); setNotice({ text: r.message, tone: "green" }); onChanged(); }
    catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
    finally { setBusy(false); }
  };

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-2xl text-emerald-ink">{b.company || b.contactName}</h3>
            {{ deposit_paid: <Badge tone="green">Deposit paid</Badge>, cancelled: <Badge tone="red">Cancelled</Badge>, pending_payment: <Badge tone="gray">Not paid</Badge>, expired: <Badge tone="gray">Checkout expired</Badge> }[b.status]}
            {isTest && <Badge tone="gold">Test booking</Badge>}
          </div>
          <p className="mt-1 text-sm text-onyx/70">{b.packageName} · {formatDate(b.eventDate, { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })} · {b.guests} guests{b.venue ? ` · ${b.venue}` : ""}</p>
          <p className="mt-1 text-xs text-stone">{b.contactName} · <a href={`mailto:${b.email}`} className="hover:underline">{b.email}</a>{b.phone ? ` · ${b.phone}` : ""}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {b.eventId
            ? <Link to={`/dashboard/events/${b.eventId}`}><Button variant="ghost">Open event →</Button></Link>
            : <Button onClick={createEvent} disabled={busy || b.status !== "deposit_paid"}>Create event</Button>}
        </div>
      </div>

      <div className="mt-5 grid gap-4 border-t border-black/5 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-onyx/50">Deposit</p>
          <p className="mt-1">{money(b.depositAmount, b.currency)}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-onyx/50">Balance due ({b.currency.toUpperCase()})</p>
          <div className="flex gap-2">
            <input type="number" min="0" step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)} placeholder="Not set" className={`${inputClass} !py-1.5`} />
            <Button variant="ghost" className="!px-3 !py-1.5" disabled={busy} onClick={() => save({ balanceAmount: balance === "" ? null : Math.round(Number(balance) * 100) }, "Balance saved. The client sees it on their booking page.")}>Save</Button>
          </div>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-onyx/50">Planner</p>
          <select value={b.plannerId?._id || ""} disabled={busy} onChange={(e) => save({ plannerId: e.target.value || null }, "Planner saved. The client sees their name and email.")} className={`${inputClass} !py-1.5`}>
            <option value="">Not assigned</option>
            {staff.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
          </select>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-onyx/50">Client link</p>
          <p className="mt-1 text-sm text-onyx/70">{b.clientLinkSentAt ? `Sent ${formatDateTime(b.clientLinkSentAt)}` : "Not sent"}</p>
          <button type="button" onClick={resendLink} disabled={busy || b.status === "cancelled"} className="text-xs font-semibold text-emerald-ink hover:underline disabled:opacity-50">Email a new link</button>
        </div>
      </div>

      {(b.guestList?.length > 0 || b.notes) && (
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-onyx/70">
          {b.guestList?.length > 0 && <span>Client&apos;s guest list: <strong>{b.guestList.length}</strong>{b.guestsWaiting ? <> · <span className="text-[#7a5e2c]">{b.guestsWaiting} not yet added to the event</span></> : " · all added"}</span>}
          {b.notes && <span className="whitespace-pre-line">Notes: {b.notes}</span>}
        </div>
      )}
      {b.status === "deposit_paid" && (
        <button type="button" disabled={busy} onClick={() => window.confirm("Mark this booking as cancelled? The date becomes free again.") && save({ status: "cancelled" }, "Booking cancelled.")}
          className="mt-4 text-xs text-stone hover:text-red-700">Cancel booking</button>
      )}
    </Card>
  );
}

function Bookings() {
  const { user } = useContext(AuthContext);
  const [showAll, setShowAll] = useState(false);
  const { data, error, loading, reload } = useLoad(user?.role === "admin" ? `/manage/bookings${showAll ? "?all=1" : ""}` : null, [showAll]);
  const staff = useLoad(user?.role === "admin" ? "/users" : null);
  const [notice, setNotice] = useState({ text: "", tone: "green" });

  if (user?.role !== "admin") return <Empty>Only admins can see bookings.</Empty>;
  if (loading) return <Loading />;
  const approved = (staff.data?.users || []).filter((u) => u.role !== "pending");
  const bookings = data?.bookings || [];

  return (
    <>
      <PageHeader eyebrow="Clients" title="Bookings" subtitle="Reservations with a paid deposit. Assign a planner, set the balance, and start the event."
        actions={<label className="flex items-center gap-2 text-sm text-onyx/70"><input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show unpaid and cancelled too</label>} />
      <Notice tone="red">{error}</Notice>
      <Notice tone={notice.tone} onClose={() => setNotice({ text: "" })}>{notice.text}</Notice>
      <div className="space-y-4">
        {bookings.length ? bookings.map((b) => <BookingCard key={b._id} b={b} staff={approved} onChanged={reload} setNotice={setNotice} />)
          : <Empty>No bookings yet. They appear here once a client pays a deposit (or you use Simulate payment in test mode).</Empty>}
      </div>
    </>
  );
}

export default Bookings;
