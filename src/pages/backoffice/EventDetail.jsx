import { useContext } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AuthContext } from "../../context/auth.context";
import { useLoad, Badge, Loading, Notice, formatDateTime } from "../../components/backoffice/ui";
import DetailsTab from "./event/DetailsTab";
import GuestsTab from "./event/GuestsTab";
import TeamTab from "./event/TeamTab";
import LoungeTab from "./event/LoungeTab";
import MysteryTab from "./event/MysteryTab";

function EventDetail() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [params, setParams] = useSearchParams();
  const { data: event, error, loading, reload } = useLoad(`/manage/events/${id}`, [id]);
  const isAdmin = user?.role === "admin";

  if (loading) return <Loading />;
  if (error) return <Notice tone="red">{error}</Notice>;

  const tabs = [
    ["guests", "Guests"],
    ["details", "Details & agenda"],
    ["team", "Team"],
    ["lounge", "Lounge"],
    ...(event.mode === "mystery" ? [["mystery", "Mystery"]] : []),
  ];
  const tab = tabs.some(([k]) => k === params.get("tab")) ? params.get("tab") : "guests";
  const props = { event, isAdmin, reload };

  return (
    <>
      <Link to="/dashboard/events" className="text-sm text-stone hover:text-emerald-ink">← Events</Link>
      <div className="mb-6 mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{event.eventType || "Event"}</p>
            {event.mode === "mystery" && <Badge tone="gold">Mystery game</Badge>}
            {!event.loungeOpen && <Badge tone="gray">Lounge closed</Badge>}
          </div>
          <h1 className="mt-1 font-display text-4xl leading-tight text-emerald-ink sm:text-5xl">{event.name}</h1>
          <p className="mt-1 text-onyx/60">{formatDateTime(event.date)}{event.location ? ` · ${event.location}` : ""}</p>
        </div>
      </div>

      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-black/10">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setParams({ tab: k })}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm transition ${tab === k ? "border-emerald-ink font-semibold text-emerald-ink" : "border-transparent text-onyx/60 hover:text-onyx"}`}>{label}</button>
        ))}
      </div>

      {tab === "guests" && <GuestsTab {...props} />}
      {tab === "details" && <DetailsTab {...props} />}
      {tab === "team" && <TeamTab {...props} />}
      {tab === "lounge" && <LoungeTab {...props} />}
      {tab === "mystery" && <MysteryTab {...props} />}
    </>
  );
}

export default EventDetail;
