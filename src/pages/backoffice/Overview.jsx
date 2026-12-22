import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/auth.context";
import { useLoad, PageHeader, Card, Badge, Empty, Loading, Notice, formatDateTime, Button } from "../../components/backoffice/ui";

function Stat({ label, value, to }) {
  const inner = (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5 transition hover:ring-gold">
      <p className="font-display text-4xl text-emerald-ink">{value ?? "—"}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-onyx/50">{label}</p>
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

function Overview() {
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === "admin";
  const events = useLoad("/manage/events");
  const bookings = useLoad(isAdmin ? "/manage/bookings" : null);
  const users = useLoad(isAdmin ? "/users" : null);

  if (events.loading) return <Loading />;
  const now = Date.now();
  const upcoming = (events.data?.events || []).filter((e) => !e.date || new Date(e.date).getTime() > now - 864e5);
  const pendingStaff = (users.data?.users || []).filter((u) => u.role === "pending");
  const needsEvent = (bookings.data?.bookings || []).filter((b) => !b.eventId);
  const guestsWaiting = (bookings.data?.bookings || []).reduce((n, b) => n + (b.guestsWaiting || 0), 0);
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageHeader eyebrow="Back office" title={`${greeting}, ${user?.name?.split(" ")[0] || ""}.`}
        subtitle={isAdmin ? "Here's what needs your attention." : "Here are the events you're working on."}
        actions={isAdmin && <Link to="/dashboard/events/new"><Button>New event</Button></Link>} />
      <Notice tone="red">{events.error}</Notice>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Upcoming events" value={upcoming.length} to="/dashboard/events" />
        {isAdmin && <Stat label="Bookings without an event" value={needsEvent.length} to="/dashboard/bookings" />}
        {isAdmin && <Stat label="Client guests to add" value={guestsWaiting} to="/dashboard/bookings" />}
        {isAdmin && <Stat label="Staff awaiting approval" value={pendingStaff.length} to="/dashboard/staff" />}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card title="Coming up" actions={<Link to="/dashboard/events" className="text-sm font-semibold text-emerald-ink hover:underline">All events →</Link>}>
          {upcoming.length ? (
            <ul className="divide-y divide-black/5">
              {upcoming.slice(0, 6).map((e) => (
                <li key={e._id}>
                  <Link to={`/dashboard/events/${e._id}`} className="flex items-center justify-between gap-4 py-3 hover:text-emerald-ink">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{e.name}</span>
                      <span className="text-xs text-stone">{formatDateTime(e.date)}{e.location ? ` · ${e.location}` : ""}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      {e.mode === "mystery" && <Badge tone="gold">Mystery</Badge>}
                      <Badge tone="green">{e.guestCounts.attending}/{e.guestCounts.total} attending</Badge>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Empty>{isAdmin ? "No upcoming events yet. Create one, or start one from a booking." : "You're not on any upcoming event's team yet."}</Empty>}
        </Card>

        {isAdmin && (
          <Card title="To do">
            <ul className="space-y-3 text-sm">
              {needsEvent.slice(0, 4).map((b) => (
                <li key={b._id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate">New booking: <strong>{b.company || b.contactName}</strong></span>
                  <Link to="/dashboard/bookings" className="shrink-0 text-xs font-semibold text-emerald-ink hover:underline">Set up →</Link>
                </li>
              ))}
              {pendingStaff.slice(0, 4).map((u) => (
                <li key={u._id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate"><strong>{u.name}</strong> wants a staff account</span>
                  <Link to="/dashboard/staff" className="shrink-0 text-xs font-semibold text-emerald-ink hover:underline">Review →</Link>
                </li>
              ))}
              {!needsEvent.length && !pendingStaff.length && <Empty>All caught up.</Empty>}
            </ul>
          </Card>
        )}
      </div>
    </>
  );
}

export default Overview;
