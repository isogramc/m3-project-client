import { useCallback, useEffect, useRef, useState } from "react";
import { Eyebrow, clock } from "./shared";

// The event's private chat. New messages are fetched every few seconds while it's on screen.
function LoungeSection({ api, portal }) {
  const { guest, event, mystery } = portal;
  const [messages, setMessages] = useState([]);
  const [pinned, setPinned] = useState([]);
  const [open, setOpen] = useState(event.loungeOpen);
  const [body, setBody] = useState("");
  const [inCharacter, setInCharacter] = useState(Boolean(mystery?.myCharacter));
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const lastSeen = useRef(null);
  const listEnd = useRef(null);

  const loadAll = useCallback(async () => {
    const data = await api("get", "/messages");
    setMessages(data.messages);
    setPinned(data.pinned || []);
    setOpen(data.loungeOpen);
    lastSeen.current = data.messages.at(-1)?.createdAt || data.serverTime;
  }, [api]);

  const loadNew = useCallback(async () => {
    if (document.hidden || !lastSeen.current) return;
    const data = await api("get", `/messages?after=${encodeURIComponent(lastSeen.current)}`);
    setOpen(data.loungeOpen);
    if (data.messages.length) {
      setMessages((m) => [...m, ...data.messages.filter((n) => !m.some((x) => x._id === n._id))]);
      lastSeen.current = data.messages.at(-1).createdAt;
      if (data.messages.some((m) => m.kind === "announcement")) loadAll(); // refresh pinned
    }
  }, [api, loadAll]);

  useEffect(() => {
    loadAll().catch(() => setError("We couldn't load the lounge. Please refresh the page."));
    const quick = setInterval(() => loadNew().catch(() => {}), 4000);
    const full = setInterval(() => loadAll().catch(() => {}), 60000); // picks up removed messages
    return () => { clearInterval(quick); clearInterval(full); };
  }, [loadAll, loadNew]);

  useEffect(() => { listEnd.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [messages.length]);

  const send = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError("");
    try {
      const m = await api("post", "/messages", { body, inCharacter });
      setMessages((list) => [...list, m]);
      lastSeen.current = m.createdAt;
      setBody("");
    } catch (err) {
      setError(err.response?.data?.message || "Your message didn't send. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const canPost = open && guest.rsvp !== "declined";

  return (
    <div className="flex h-[calc(100dvh-210px)] min-h-[480px] flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-black/5 shadow-[0_8px_32px_rgba(15,59,46,0.06)]">
      <div className="border-b border-black/5 px-5 py-4">
        <Eyebrow>The lounge</Eyebrow>
        <p className="text-sm text-onyx/60">A private room for this evening&apos;s guests.</p>
      </div>

      {pinned.length > 0 && (
        <div className="space-y-2 border-b border-black/5 bg-emerald-ink px-5 py-3 text-ivory">
          {pinned.map((p) => (
            <p key={p._id} className="text-sm"><span className="mr-2 text-gold">📌 {p.authorName}:</span>{p.body}</p>
          ))}
        </div>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && <p className="py-10 text-center text-sm text-stone">No messages yet. Say hello!</p>}
        {messages.map((m) => {
          if (m.kind === "announcement") {
            return (
              <div key={m._id} className="mx-auto max-w-md rounded-2xl bg-gold/15 px-4 py-3 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7a5e2c]">Announcement · {clock(m.createdAt)}</p>
                <p className="mt-1 text-sm text-onyx">{m.body}</p>
              </div>
            );
          }
          return (
            <div key={m._id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${m.mine ? "rounded-br-md bg-emerald-ink text-ivory" : "rounded-bl-md bg-ivory"}`}>
                <p className={`text-xs ${m.mine ? "text-gold" : "font-semibold text-emerald-ink"}`}>
                  {m.mine ? "You" : m.characterName || m.authorName}
                  {m.characterName && <span className="font-normal opacity-70">{m.mine ? ` as ${m.characterName}` : ` · ${m.authorName}`}</span>}
                  <span className="ml-2 font-normal opacity-60">{clock(m.createdAt)}</span>
                </p>
                <p className="mt-0.5 whitespace-pre-line break-words text-sm">{m.body}</p>
              </div>
            </div>
          );
        })}
        <div ref={listEnd} />
      </div>

      <form onSubmit={send} className="border-t border-black/5 p-3">
        {error && <p className="mb-2 text-sm text-red-700" role="alert">{error}</p>}
        {!canPost ? (
          <p className="py-2 text-center text-sm text-stone">
            {!open ? "The lounge is closed right now." : "The lounge is for guests who are attending. Change your reply on the Invitation tab to join in."}
          </p>
        ) : (
          <>
            {mystery?.myCharacter && (
              <label className="mb-2 flex items-center gap-2 px-1 text-xs text-onyx/70">
                <input type="checkbox" checked={inCharacter} onChange={(e) => setInCharacter(e.target.checked)} />
                Speak as <strong className="text-emerald-ink">{mystery.myCharacter.name}</strong>
              </label>
            )}
            <div className="flex gap-2">
              <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} placeholder="Write a message…" aria-label="Message"
                className="min-w-0 flex-1 rounded-full border-0 bg-ivory/70 px-4 py-3 text-sm ring-1 ring-black/10 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-ink" />
              <button type="submit" disabled={sending || !body.trim()} className="rounded-full bg-emerald-ink px-5 text-sm font-semibold text-ivory disabled:opacity-50">Send</button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

export default LoungeSection;
