import { useState } from "react";
import { api, errorText, useLoad, Card, Button, Badge, Notice, Empty, Field, Toggle, inputClass, fromInputDateTime, formatDateTime } from "../../../components/backoffice/ui";

const BLANK_CHAR = { name: "", role: "", backstory: "", secret: "", objective: "", costumeTip: "" };
const BLANK_CLUE = { title: "", body: "", unlockAt: "", characterId: "" };

function CharacterForm({ initial, onSave, onCancel }) {
  const [c, setC] = useState({ ...BLANK_CHAR, ...initial });
  const set = (k) => (e) => setC({ ...c, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(c); }} className="grid gap-3 rounded-2xl bg-ivory/60 p-4 sm:grid-cols-2">
      <Field label="Name"><input required value={c.name} onChange={set("name")} className={inputClass} /></Field>
      <Field label="Role in the story"><input value={c.role} onChange={set("role")} className={inputClass} placeholder="e.g. The business partner" /></Field>
      <Field label="Backstory" hint="Everyone can read this." className="sm:col-span-2"><textarea required rows={3} value={c.backstory} onChange={set("backstory")} className={inputClass} /></Field>
      <Field label="Secret" hint="Only the guest playing this character sees it."><textarea rows={3} value={c.secret} onChange={set("secret")} className={inputClass} /></Field>
      <Field label="Objective for the evening" hint="Only the guest playing this character sees it."><textarea rows={3} value={c.objective} onChange={set("objective")} className={inputClass} /></Field>
      <Field label="Costume tip" className="sm:col-span-2"><input value={c.costumeTip} onChange={set("costumeTip")} className={inputClass} /></Field>
      <div className="flex gap-2 sm:col-span-2"><Button type="submit">Save character</Button><Button variant="ghost" onClick={onCancel}>Cancel</Button></div>
    </form>
  );
}

function MysteryTab({ event, isAdmin, reload: reloadEvent }) {
  const chars = useLoad(`/manage/events/${event._id}/characters`, [event._id]);
  const clues = useLoad(`/manage/events/${event._id}/clues`, [event._id]);
  const votes = useLoad(`/manage/events/${event._id}/votes`, [event._id]);
  const [editing, setEditing] = useState(null); // character id, "new" or null
  const [clue, setClue] = useState(BLANK_CLUE);
  const [intro, setIntro] = useState(event.mysteryIntro || "");
  const [solution, setSolution] = useState({ id: event.solutionCharacterId || "", explanation: event.solutionExplanation || "" });
  const [notice, setNotice] = useState({ text: "", tone: "green" });

  const characters = chars.data?.characters || [];
  const ok = (text) => setNotice({ text, tone: "green" });
  const fail = (err) => setNotice({ text: errorText(err), tone: "red" });
  const saveEvent = async (patch, msg) => { try { await api("put", `/manage/events/${event._id}`, patch); ok(msg); reloadEvent(); votes.reload(); } catch (err) { fail(err); } };

  const saveChar = async (c) => {
    try {
      if (editing === "new") await api("post", `/manage/events/${event._id}/characters`, c);
      else await api("put", `/manage/events/${event._id}/characters/${editing}`, c);
      setEditing(null); ok("Character saved."); chars.reload();
    } catch (err) { fail(err); }
  };
  const deleteChar = async (c) => {
    if (!window.confirm(`Delete ${c.name}? Guests playing this character will have none.`)) return;
    try { await api("delete", `/manage/events/${event._id}/characters/${c._id}`); chars.reload(); clues.reload(); } catch (err) { fail(err); }
  };
  const importLibrary = async () => {
    try { const r = await api("post", `/manage/events/${event._id}/characters/import`); ok(`Added ${r.added} character${r.added === 1 ? "" : "s"} from the story library.`); chars.reload(); } catch (err) { fail(err); }
  };
  const addClue = async (e) => {
    e.preventDefault();
    try { await api("post", `/manage/events/${event._id}/clues`, { ...clue, unlockAt: fromInputDateTime(clue.unlockAt), characterId: clue.characterId || undefined }); setClue(BLANK_CLUE); ok("Clue scheduled."); clues.reload(); } catch (err) { fail(err); }
  };
  const deleteClue = async (c) => {
    if (!window.confirm(`Delete the clue "${c.title}"?`)) return;
    try { await api("delete", `/manage/events/${event._id}/clues/${c._id}`); clues.reload(); } catch (err) { fail(err); }
  };

  const tally = votes.data?.tally || [];
  const maxVotes = Math.max(1, ...tally.map((t) => t.votes));

  return (
    <div className="space-y-6">
      <Notice tone={notice.tone} onClose={() => setNotice({ text: "" })}>{notice.text}</Notice>

      <Card title="The story" actions={isAdmin && <Button variant="ghost" onClick={() => saveEvent({ mysteryIntro: intro }, "Story saved.")}>Save</Button>}>
        <Field label="Introduction" hint="Every guest reads this in their portal before the evening.">
          <textarea disabled={!isAdmin} rows={5} value={intro} onChange={(e) => setIntro(e.target.value)} className={inputClass} placeholder="It is 1927. The Chase fortune is about to change hands…" />
        </Field>
      </Card>

      <Card title={`Characters (${characters.length})`} actions={isAdmin && (<><Button variant="ghost" onClick={importLibrary}>Copy from story library</Button><Button onClick={() => setEditing("new")}>New character</Button></>)}>
        {editing === "new" && <div className="mb-4"><CharacterForm onSave={saveChar} onCancel={() => setEditing(null)} /></div>}
        {characters.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {characters.map((c) => editing === c._id ? (
              <div key={c._id} className="md:col-span-2"><CharacterForm initial={c} onSave={saveChar} onCancel={() => setEditing(null)} /></div>
            ) : (
              <div key={c._id} className="rounded-2xl p-4 ring-1 ring-black/5">
                <div className="flex items-start justify-between gap-2">
                  <div><p className="font-display text-xl text-emerald-ink">{c.name}</p><p className="text-xs text-stone">{c.role}</p></div>
                  {c.playedBy?.length ? <Badge tone="green">{c.playedBy.map((p) => p.name).join(", ")}</Badge> : <Badge tone="gray">Not cast</Badge>}
                </div>
                <p className="mt-2 line-clamp-3 text-sm text-onyx/70">{c.backstory}</p>
                {c.secret && <p className="mt-2 line-clamp-2 text-xs text-[#7a5e2c]">Secret: {c.secret}</p>}
                {isAdmin && <div className="mt-3 flex gap-4 text-xs"><button type="button" onClick={() => setEditing(c._id)} className="font-semibold text-emerald-ink hover:underline">Edit</button><button type="button" onClick={() => deleteChar(c)} className="text-stone hover:text-red-700">Delete</button></div>}
              </div>
            ))}
          </div>
        ) : <Empty>No characters yet. Create them, or copy them from the story library. Then give each guest a character on the Guests tab.</Empty>}
      </Card>

      <Card title="Timed clues">
        <p className="mb-4 text-sm text-onyx/60">Clues appear in guests&apos; portals at the time you set. Leave &quot;For&quot; empty for everyone, or choose one character for a private clue.</p>
        {(clues.data?.clues || []).length ? (
          <ol className="mb-5 space-y-2">
            {clues.data.clues.map((c) => {
              const live = new Date(c.unlockAt) <= new Date();
              return (
                <li key={c._id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-ivory/60 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{c.title} {live ? <Badge tone="green">Revealed</Badge> : <Badge tone="gray">{formatDateTime(c.unlockAt)}</Badge>} {c.characterId && <Badge tone="gold">Only {c.characterId.name}</Badge>}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-onyx/70">{c.body}</p>
                  </div>
                  {isAdmin && <button type="button" onClick={() => deleteClue(c)} className="text-xs text-stone hover:text-red-700">Delete</button>}
                </li>
              );
            })}
          </ol>
        ) : <div className="mb-5"><Empty>No clues scheduled.</Empty></div>}
        {isAdmin && (
          <form onSubmit={addClue} className="grid gap-3 border-t border-black/5 pt-5 sm:grid-cols-3">
            <Field label="Title"><input required value={clue.title} onChange={(e) => setClue({ ...clue, title: e.target.value })} className={inputClass} /></Field>
            <Field label="Reveal at"><input required type="datetime-local" value={clue.unlockAt} onChange={(e) => setClue({ ...clue, unlockAt: e.target.value })} className={inputClass} /></Field>
            <Field label="For"><select value={clue.characterId} onChange={(e) => setClue({ ...clue, characterId: e.target.value })} className={inputClass}><option value="">Everyone</option>{characters.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></Field>
            <Field label="Clue" className="sm:col-span-3"><textarea required rows={3} value={clue.body} onChange={(e) => setClue({ ...clue, body: e.target.value })} className={inputClass} /></Field>
            <div className="sm:col-span-3"><Button type="submit">Schedule clue</Button> <span className="ml-2 text-xs text-stone">The event starts {formatDateTime(event.date)}. Times are in your computer's time zone.</span></div>
          </form>
        )}
      </Card>

      <Card title="Final vote">
        <div className="flex flex-wrap items-center gap-6">
          <Toggle disabled={!isAdmin || event.solutionRevealed} checked={event.votingOpen} onChange={(v) => saveEvent({ votingOpen: v }, v ? "Voting is open: guests can name the culprit." : "Voting closed.")} label="Voting open" />
          <span className="text-sm text-onyx/60">{votes.data?.totalVotes ?? 0} vote{votes.data?.totalVotes === 1 ? "" : "s"} so far</span>
          <button type="button" onClick={votes.reload} className="text-xs font-semibold text-emerald-ink hover:underline">Refresh</button>
        </div>
        {tally.length > 0 && (
          <ul className="mt-4 space-y-2">
            {tally.map((t) => (
              <li key={t.characterId} className="grid grid-cols-[140px_1fr_40px] items-center gap-3 text-sm">
                <span className="truncate">{t.name}</span>
                <span className="h-2.5 rounded-full bg-ivory"><span className="block h-2.5 rounded-full bg-gold" style={{ width: `${(t.votes / maxVotes) * 100}%` }} /></span>
                <span className="text-right text-onyx/60">{t.votes}</span>
              </li>
            ))}
          </ul>
        )}
        {isAdmin && (
          <div className="mt-6 grid gap-3 border-t border-black/5 pt-5 sm:grid-cols-2">
            <Field label="Who did it?"><select value={solution.id} onChange={(e) => setSolution({ ...solution, id: e.target.value })} className={inputClass}><option value="">Choose the culprit…</option>{characters.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></Field>
            <Field label="How it happened" hint="Shown to guests at the reveal." className="sm:col-span-2"><textarea rows={3} value={solution.explanation} onChange={(e) => setSolution({ ...solution, explanation: e.target.value })} className={inputClass} /></Field>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button variant="ghost" onClick={() => saveEvent({ solutionCharacterId: solution.id, solutionExplanation: solution.explanation }, "Solution saved. Guests can't see it until you reveal it.")}>Save solution</Button>
              {event.solutionRevealed
                ? <Button variant="ghost" onClick={() => saveEvent({ solutionRevealed: false }, "The reveal is hidden again.")}>Hide the reveal</Button>
                : <Button variant="gold" disabled={!event.solutionCharacterId} onClick={() => window.confirm("Reveal the culprit to every guest now? Voting will close.") && saveEvent({ solutionRevealed: true, votingOpen: false }, "Revealed! Guests can see the answer and how they voted.")}>Reveal to guests</Button>}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default MysteryTab;
