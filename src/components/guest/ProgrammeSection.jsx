import { Panel, Eyebrow, longDate } from "./shared";

function ProgrammeSection({ event }) {
  return (
    <Panel>
      <Eyebrow>The programme</Eyebrow>
      <h2 className="mt-2 font-display text-4xl text-emerald-ink">{event.date ? longDate(event.date) : "The evening"}</h2>
      {event.agenda?.length ? (
        <ol className="relative mt-8 space-y-8 border-l border-gold/50 pl-8">
          {event.agenda.map((a, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[37px] top-1.5 size-3 rounded-full bg-gold ring-4 ring-white" />
              {a.time && <p className="font-display text-xl text-gold">{a.time}</p>}
              <p className="font-display text-2xl text-emerald-ink">{a.title}</p>
              {a.details && <p className="mt-1 text-onyx/60">{a.details}</p>}
            </li>
          ))}
        </ol>
      ) : <p className="mt-6 text-onyx/60">The programme will appear here closer to the day.</p>}
    </Panel>
  );
}

export default ProgrammeSection;
