import { useEffect, useRef, useState } from "react";
import { api, errorText, useLoad, Card, Button, Badge, Notice, Empty, inputClass } from "../../../components/backoffice/ui";

const time = (d) => new Date(d).toLocaleString(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" });

function LoungeTab({ event }) {
  const { data, error, reload, setData } = useLoad(`/manage/events/${event._id}/messages`, [event._id]);
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(true);
  const [notice, setNotice] = useState({ text: "", tone: "green" });
  const bottom = useRef(null);

  // Check for new messages every 5 seconds while this tab is open.
  useEffect(() => { const t = setInterval(reload, 5000); return () => clearInterval(t); }, [reload]);
  const count = data?.messages?.length || 0;
  useEffect(() => { bottom.current?.scrollIntoView({ block: "nearest" }); }, [count]);

  const messages = data?.messages || [];
  const post = async (e) => {
    e.preventDefault();
    try { const m = await api("post", `/manage/events/${event._id}/announcements`, { body, pinned }); setData((d) => ({ ...d, messages: [...d.messages, m] })); setBody(""); }
    catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
  };
  const pin = async (m) => {
    try { const u = await api("put", `/manage/events/${event._id}/messages/${m._id}`, { pinned: !m.pinned }); setData((d) => ({ ...d, messages: d.messages.map((x) => (x._id === m._id ? u : x)) })); }
    catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
  };
  const remove = async (m) => {
    if (!window.confirm("Remove this message for everyone?")) return;
    try { await api("delete", `/manage/events/${event._id}/messages/${m._id}`); setData((d) => ({ ...d, messages: d.messages.filter((x) => x._id !== m._id) })); }
    catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <Card title="Lounge" actions={!event.loungeOpen && <Badge tone="gray">Closed to guests</Badge>}>
        <Notice tone="red">{error}</Notice>
        <Notice tone={notice.tone} onClose={() => setNotice({ text: "" })}>{notice.text}</Notice>
        <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
          {messages.length ? messages.map((m) => (
            <div key={m._id} className={`rounded-2xl px-4 py-3 ${m.kind === "announcement" ? "bg-emerald-ink text-ivory" : "bg-ivory/70"}`}>
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className={m.kind === "announcement" ? "text-gold" : "font-semibold text-onyx/80"}>
                  {m.kind === "announcement" ? `Announcement · ${m.authorName}` : m.characterName ? `${m.characterName} (${m.authorName})` : m.authorName}
                  {m.pinned && " · pinned"}
                </span>
                <span className="opacity-60">{time(m.createdAt)}</span>
              </div>
              <p className="mt-1 whitespace-pre-line text-sm">{m.body}</p>
              <div className={`mt-2 flex gap-4 text-xs ${m.kind === "announcement" ? "text-ivory/60" : "text-stone"}`}>
                <button type="button" onClick={() => pin(m)} className="hover:underline">{m.pinned ? "Unpin" : "Pin"}</button>
                <button type="button" onClick={() => remove(m)} className="hover:underline">Remove</button>
              </div>
            </div>
          )) : <Empty>No messages yet. Guests&apos; messages appear here as they arrive.</Empty>}
          <div ref={bottom} />
        </div>
      </Card>
      <Card title="Announce">
        <form onSubmit={post} className="space-y-3">
          <textarea required rows={4} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} className={inputClass} placeholder="Dinner is served in the Grand Salon." />
          <label className="flex items-center gap-2 text-sm text-onyx/70"><input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} /> Pin to the top of guests&apos; lounge</label>
          <Button type="submit" variant="gold" className="w-full">Post announcement</Button>
        </form>
        <p className="mt-4 text-xs text-stone">Updates every few seconds.</p>
      </Card>
    </div>
  );
}

export default LoungeTab;
