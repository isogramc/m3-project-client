import { useMemo, useState } from "react";
import { api, errorText, useLoad, Card, Button, Badge, Notice, Loading, Empty, inputClass, formatDate } from "../../../components/backoffice/ui";

const RSVP = { attending: ["green", "Attending"], declined: ["red", "Declined"], pending: ["gray", "No reply"] };

function GuestsTab({ event, isAdmin }) {
  const { data, error, loading, reload, setData } = useLoad(`/manage/events/${event._id}/guests`, [event._id]);
  const characters = useLoad(event.mode === "mystery" ? `/manage/events/${event._id}/characters` : null, [event._id]);
  const [list, setList] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ text: "", tone: "green" });

  const guests = useMemo(() => data?.guests || [], [data]);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? guests.filter((g) => `${g.firstName} ${g.lastName} ${g.email}`.toLowerCase().includes(q)) : guests;
  }, [guests, search]);

  if (loading) return <Loading />;
  const count = (k) => guests.filter((g) => g.rsvp === k).length;
  const notInvited = guests.filter((g) => !g.invitedAt).length;
  const checkedIn = guests.filter((g) => g.checkedInAt).length;
  const ok = (text) => setNotice({ text, tone: "green" });
  const fail = (err) => setNotice({ text: errorText(err), tone: "red" });

  const run = async (fn) => { setBusy(true); try { await fn(); } catch (err) { fail(err); } finally { setBusy(false); } };

  const addGuests = (e) => {
    e.preventDefault();
    run(async () => {
      const r = await api("post", `/manage/events/${event._id}/guests`, { list });
      setList("");
      ok(`Added ${r.added} guest${r.added === 1 ? "" : "s"}.${r.skipped?.length ? ` Skipped ${r.skipped.length}: ${[...new Set(r.skipped.map((s) => s.reason.toLowerCase()))].join(", ")}.` : ""}`);
      reload();
    });
  };
  const fromBooking = () => run(async () => { const r = await api("post", `/manage/events/${event._id}/guests/from-booking`); ok(r.message); reload(); });
  const invite = (scope) => {
    const n = scope === "new" ? notInvited : guests.length;
    if (!n) return ok("Everyone on the list has already been invited.");
    const msg = scope === "new" ? `Email invitations to ${n} guest${n === 1 ? "" : "s"} who haven't been invited yet?` : `Email a fresh invitation to all ${n} guests? Their old links will stop working.`;
    if (!window.confirm(msg)) return;
    run(async () => { const r = await api("post", `/manage/events/${event._id}/invites`, { scope }); setNotice({ text: r.message + (r.failed?.length ? ` ${r.failed.length} failed: ${r.failed.map((f) => f.email).join(", ")}` : ""), tone: r.failed?.length ? "red" : "green" }); reload(); });
  };
  const resendOne = (g) => window.confirm(`Email ${g.email} a new invitation? Their old link will stop working.`) &&
    run(async () => { await api("post", `/manage/events/${event._id}/invites`, { scope: "selected", guestIds: [g._id] }); ok(`Invitation sent to ${g.email}.`); reload(); });
  const update = (g, patch) => run(async () => {
    const updated = await api("put", `/manage/events/${event._id}/guests/${g._id}`, patch);
    setData((d) => ({ ...d, guests: d.guests.map((x) => (x._id === g._id ? updated : x)) }));
  });
  const remove = (g) => window.confirm(`Remove ${g.firstName} ${g.lastName || ""} from the guest list?`) &&
    run(async () => { await api("delete", `/manage/events/${event._id}/guests/${g._id}`); setData((d) => ({ ...d, guests: d.guests.filter((x) => x._id !== g._id) })); });

  return (
    <div className="space-y-6">
      <Notice tone="red">{error}</Notice>
      <Notice tone={notice.tone} onClose={() => setNotice({ text: "" })}>{notice.text}</Notice>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[["On the list", guests.length], ["Attending", count("attending")], ["No reply", count("pending")], ["Declined", count("declined")], ["Checked in", checkedIn]].map(([l, n]) => (
          <div key={l} className="rounded-2xl bg-white p-4 ring-1 ring-black/5"><p className="font-display text-3xl text-emerald-ink">{n}</p><p className="text-xs text-onyx/50">{l}</p></div>
        ))}
      </div>

      {isAdmin && (
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Card title="Add guests">
            <form onSubmit={addGuests} className="space-y-3">
              <textarea required rows={4} value={list} onChange={(e) => setList(e.target.value)} className={`${inputClass} font-mono`}
                placeholder={"Anna de Vries <anna@company.com>\nBram Jansen, bram@company.com\nchloe@company.com"} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-stone">One per line. Paste straight from a spreadsheet or email.</span>
                <Button type="submit" disabled={busy}>Add to list</Button>
              </div>
            </form>
            {event.bookingId && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-4 text-sm">
                <span className="text-onyx/70">The client can add guests from their booking page.</span>
                <Button variant="ghost" onClick={fromBooking} disabled={busy}>Add the client&apos;s guests</Button>
              </div>
            )}
          </Card>
          <Card title="Invitations">
            <p className="text-sm text-onyx/70">Each guest gets a personal link to their invitation, RSVP{event.mode === "mystery" ? ", character" : ""} and the lounge.</p>
            <div className="mt-4 flex flex-col gap-2">
              <Button variant="gold" onClick={() => invite("new")} disabled={busy || !notInvited}>Send to {notInvited} new guest{notInvited === 1 ? "" : "s"}</Button>
              <Button variant="ghost" onClick={() => invite("all")} disabled={busy || !guests.length}>Resend to everyone</Button>
            </div>
          </Card>
        </div>
      )}

      <Card title="Guest list" actions={<input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search guests" className={`${inputClass} !w-56 !py-1.5`} />}>
        {shown.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.1em] text-onyx/50">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Guest</th><th className="py-2 pr-3 font-semibold">RSVP</th><th className="py-2 pr-3 font-semibold">Invited</th>
                  {event.mode === "mystery" && <th className="py-2 pr-3 font-semibold">Character</th>}
                  <th className="py-2 pr-3 font-semibold">At the door</th><th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {shown.map((g) => (
                  <tr key={g._id} className="align-top">
                    <td className="py-3 pr-3">
                      <p className="font-medium">{g.firstName} {g.lastName}</p>
                      <p className="text-xs text-stone">{g.email}</p>
                      {g.dietary && <p className="mt-1 text-xs text-[#7a5e2c]">Dietary: {g.dietary}</p>}
                    </td>
                    <td className="py-3 pr-3"><Badge tone={RSVP[g.rsvp][0]}>{RSVP[g.rsvp][1]}</Badge></td>
                    <td className="py-3 pr-3 text-xs text-onyx/70">
                      {g.invitedAt ? <>Sent {formatDate(g.invitedAt, { day: "numeric", month: "short" })}{g.inviteCount > 1 ? ` (×${g.inviteCount})` : ""}</> : <span className="text-stone">Not yet</span>}
                      {isAdmin && g.invitedAt && <button type="button" onClick={() => resendOne(g)} className="block text-emerald-ink hover:underline">Resend</button>}
                    </td>
                    {event.mode === "mystery" && (
                      <td className="py-3 pr-3">
                        {isAdmin ? (
                          <select aria-label={`Character for ${g.firstName}`} value={g.characterId?._id || ""} onChange={(e) => update(g, { characterId: e.target.value || "" })} className={`${inputClass} !py-1 text-xs`}>
                            <option value="">None</option>
                            {(characters.data?.characters || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                          </select>
                        ) : <span className="text-xs">{g.characterId?.name || "—"}</span>}
                      </td>
                    )}
                    <td className="py-3 pr-3">
                      <button type="button" disabled={busy} onClick={() => update(g, { checkedIn: !g.checkedInAt })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${g.checkedInAt ? "bg-emerald-ink text-ivory" : "bg-white text-onyx/70 ring-1 ring-black/10 hover:ring-emerald-ink"}`}>
                        {g.checkedInAt ? "✓ Checked in" : "Check in"}
                      </button>
                    </td>
                    <td className="py-3 text-right">{isAdmin && <button type="button" onClick={() => remove(g)} className="text-xs text-stone hover:text-red-700">Remove</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>{guests.length ? "No guests match your search." : "No guests yet. Paste a list above, or add the client's guests."}</Empty>}
      </Card>
    </div>
  );
}

export default GuestsTab;
