import { useEffect, useState } from "react";
import { Panel, Eyebrow, clock } from "./shared";

function Countdown({ to, onDone }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = new Date(to).getTime() - now;
  useEffect(() => { if (left <= 0) onDone(); }, [left <= 0]); // eslint-disable-line react-hooks/exhaustive-deps
  if (left <= 0) return <span>any moment now…</span>;
  const h = Math.floor(left / 3600000), m = Math.floor((left % 3600000) / 60000), s = Math.floor((left % 60000) / 1000);
  return <span className="tabular-nums">{h > 24 ? `${Math.floor(h / 24)} days` : `${h ? `${h}h ` : ""}${m}m ${String(s).padStart(2, "0")}s`}</span>;
}

function MysterySection({ mystery, guest, onVote, reload }) {
  const [choice, setChoice] = useState(mystery.voting.myVote || "");
  const [voting, setVoting] = useState(false);
  const [note, setNote] = useState("");
  const me = mystery.myCharacter;
  const others = mystery.cast.filter((c) => c._id !== me?._id);
  const r = mystery.results;
  const votesFor = (id) => r?.tally.find((t) => String(t.characterId) === String(id))?.votes || 0;

  const vote = async () => {
    setVoting(true);
    setNote("");
    try { await onVote(choice); setNote("Your accusation is in. You can change it until voting closes."); }
    catch (err) { setNote(err.response?.data?.message || "Your vote didn't go through. Please try again."); }
    finally { setVoting(false); }
  };

  return (
    <div className="space-y-6">
      {r && (
        <Panel dark className="text-center">
          <Eyebrow>The truth is revealed</Eyebrow>
          <p className="mt-4 text-ivory/70">It was…</p>
          <p className="mt-1 font-display text-5xl text-gold">{r.culprit || "—"}</p>
          {r.explanation && <p className="mx-auto mt-5 max-w-xl whitespace-pre-line leading-relaxed text-ivory/80">{r.explanation}</p>}
          <p className="mx-auto mt-6 w-fit rounded-full bg-ivory/10 px-4 py-2 text-sm">
            {mystery.voting.myVote ? (r.guessedRight ? "🎉 You solved it!" : "Not this time — but what a performance.") : "You didn't cast a vote."}
          </p>
        </Panel>
      )}

      {mystery.intro && (
        <Panel>
          <Eyebrow>The story so far</Eyebrow>
          <p className="mt-3 whitespace-pre-line font-display text-2xl leading-relaxed text-emerald-ink">{mystery.intro}</p>
        </Panel>
      )}

      {me ? (
        <Panel dark>
          <Eyebrow>Your character</Eyebrow>
          <h2 className="mt-2 font-display text-5xl">{me.name}</h2>
          {me.role && <p className="text-gold">{me.role}</p>}
          <p className="mt-4 leading-relaxed text-ivory/80">{me.backstory}</p>
          {(me.secret || me.objective) && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {me.secret && (
                <div className="rounded-2xl border border-dashed border-gold/60 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Your secret · for your eyes only</p>
                  <p className="mt-2 text-sm leading-relaxed">{me.secret}</p>
                </div>
              )}
              {me.objective && (
                <div className="rounded-2xl bg-ivory/5 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Your objective tonight</p>
                  <p className="mt-2 text-sm leading-relaxed">{me.objective}</p>
                </div>
              )}
            </div>
          )}
          {me.costumeTip && <p className="mt-5 text-sm text-ivory/60">Costume tip: {me.costumeTip}</p>}
        </Panel>
      ) : (
        <Panel><p className="text-onyx/60">Your character will be revealed here soon.</p></Panel>
      )}

      <Panel>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div><Eyebrow>Clues</Eyebrow><h2 className="mt-2 font-display text-3xl text-emerald-ink">The evidence</h2></div>
          {mystery.nextClueAt && <p className="text-sm text-onyx/60">Next clue in <strong className="text-emerald-ink"><Countdown to={mystery.nextClueAt} onDone={reload} /></strong></p>}
        </div>
        {mystery.clues.length ? (
          <ul className="mt-5 space-y-3">
            {mystery.clues.map((c) => (
              <li key={c._id} className={`rounded-2xl p-4 ${c.private ? "border border-dashed border-gold bg-gold/10" : "bg-ivory/70"}`}>
                <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone">
                  <span className="font-semibold uppercase tracking-[0.15em] text-[#7a5e2c]">{c.private ? "Private clue · only you can see this" : "Clue"}</span>
                  <span>{clock(c.unlockAt)}</span>
                </p>
                <p className="mt-1 font-display text-2xl text-emerald-ink">{c.title}</p>
                <p className="mt-1 whitespace-pre-line text-onyx/75">{c.body}</p>
              </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-onyx/60">No clues yet. Keep your eyes open.</p>}
      </Panel>

      <Panel>
        <Eyebrow>The cast</Eyebrow>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {others.map((c) => (
            <div key={c._id} className="rounded-2xl bg-ivory/70 p-4">
              <p className="font-display text-2xl text-emerald-ink">{c.name}</p>
              {c.role && <p className="text-xs text-stone">{c.role}</p>}
              <p className="mt-2 text-sm text-onyx/70">{c.backstory}</p>
              {r && <p className="mt-2 text-xs text-stone">{votesFor(c._id)} vote{votesFor(c._id) === 1 ? "" : "s"}</p>}
            </div>
          ))}
        </div>
      </Panel>

      {mystery.voting.open && !r && (
        <Panel dark>
          <Eyebrow>Make your accusation</Eyebrow>
          <h2 className="mt-2 font-display text-3xl">Who did it?</h2>
          {guest.rsvp === "declined" ? <p className="mt-3 text-ivory/70">Only attending guests can vote.</p> : (
            <>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {mystery.cast.map((c) => (
                  <button key={c._id} type="button" onClick={() => setChoice(c._id)} aria-pressed={choice === c._id}
                    className={`rounded-2xl px-4 py-3 text-left transition ${choice === c._id ? "bg-gold text-onyx" : "bg-ivory/5 ring-1 ring-ivory/15 hover:ring-gold"}`}>
                    <span className="font-display text-xl">{c.name}</span>{c._id === me?._id && <span className="ml-2 text-xs opacity-70">(you!)</span>}
                  </button>
                ))}
              </div>
              <button type="button" onClick={vote} disabled={!choice || voting} className="mt-5 w-full rounded-full bg-gold py-3.5 font-semibold text-onyx disabled:opacity-50">
                {mystery.voting.myVote ? "Change my accusation" : "Accuse"}
              </button>
              {note && <p className="mt-3 text-center text-sm text-ivory/80" role="status">{note}</p>}
            </>
          )}
        </Panel>
      )}
    </div>
  );
}

export default MysterySection;
