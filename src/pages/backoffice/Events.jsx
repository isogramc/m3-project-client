import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/auth.context";
import { useLoad, PageHeader, Card, Badge, Button, Notice, Loading, Empty, formatDateTime } from "../../components/backoffice/ui";

function Events() {
  const { user } = useContext(AuthContext);
  const { data, error, loading } = useLoad("/manage/events");
  const [show, setShow] = useState("upcoming");
  if (loading) return <Loading />;

  const now = Date.now() - 864e5;
  const all = data?.events || [];
  const events = all.filter((e) => (show === "upcoming" ? !e.date || new Date(e.date) >= now : e.date && new Date(e.date) < now));
  if (show === "past") events.reverse();

  return (
    <>
      <PageHeader eyebrow="Events" title={user?.role === "admin" ? "All events" : "Your events"}
        actions={user?.role === "admin" && <Link to="/dashboard/events/new"><Button>New event</Button></Link>} />
      <Notice tone="red">{error}</Notice>
      <div className="mb-4 flex gap-2">
        {["upcoming", "past"].map((k) => (
          <button key={k} type="button" onClick={() => setShow(k)}
            className={`rounded-full px-4 py-1.5 text-sm capitalize ${show === k ? "bg-emerald-ink text-ivory" : "bg-white text-onyx/70 ring-1 ring-black/10"}`}>{k}</button>
        ))}
      </div>
      {events.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((e) => (
            <Link key={e._id} to={`/dashboard/events/${e._id}`}>
              <Card className="h-full transition hover:ring-gold">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-2xl leading-tight text-emerald-ink">{e.name}</h2>
                  {e.mode === "mystery" && <Badge tone="gold">Mystery</Badge>}
                </div>
                <p className="mt-1 text-sm text-onyx/60">{formatDateTime(e.date)}{e.location ? ` · ${e.location}` : ""}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge tone="green">{e.guestCounts.attending} attending</Badge>
                  <Badge tone="gray">{e.guestCounts.pending} waiting</Badge>
                  {e.guestCounts.declined > 0 && <Badge tone="red">{e.guestCounts.declined} declined</Badge>}
                  <Badge tone="blue">{e.team?.length || 0} on team</Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : <Empty>{show === "upcoming" ? "No upcoming events." : "No past events."}</Empty>}
    </>
  );
}

export default Events;
