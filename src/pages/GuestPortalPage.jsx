import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import InvitationSection from "../components/guest/InvitationSection";
import ProgrammeSection from "../components/guest/ProgrammeSection";
import LoungeSection from "../components/guest/LoungeSection";
import MysterySection from "../components/guest/MysterySection";

const API_URL = import.meta.env.VITE_API_URL;

const ICONS = {
  invitation: <path d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  programme: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  lounge: <path d="M4 5h16v11H8l-4 4z" />,
  mystery: <><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></>,
};

// The page each guest opens from the personal link in their invitation email. No account needed.
function GuestPortalPage() {
  const { token } = useParams();
  const [params, setParams] = useSearchParams();
  const [portal, setPortal] = useState(null);
  const [error, setError] = useState("");

  const api = useCallback(
    (method, path, data) => axios({ method, url: `${API_URL}/api/guest${path}`, data, headers: { "X-Guest-Token": token } }).then((r) => r.data),
    [token]
  );
  const reload = useCallback(() => api("get", "/portal").then(setPortal), [api]);

  useEffect(() => {
    reload().catch((err) => setError(err.response?.data?.message || "We couldn't open your invitation. Please try again later."));
    // Check now and then for new clues, a change of plan, the vote opening or the reveal.
    const t = setInterval(() => { if (!document.hidden) reload().catch(() => {}); }, 30000);
    return () => clearInterval(t);
  }, [reload]);

  useEffect(() => { if (portal) document.title = `${portal.event.name} — Maison Intrigue`; }, [portal]);

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory px-6 text-center font-sans">
        <div>
          <p className="font-display text-xl uppercase tracking-[0.1em] text-emerald-ink">Maison Intrigue</p>
          <p className="mt-6 font-display text-4xl text-emerald-ink">This invitation can&apos;t be opened.</p>
          <p className="mt-3 text-onyx/60">{error}</p>
        </div>
      </div>
    );
  }
  if (!portal) return <div className="grid min-h-screen place-items-center bg-ivory font-sans text-stone">Opening your invitation…</div>;

  const tabs = [
    ["invitation", "Invitation"],
    ["programme", "Programme"],
    ["lounge", "Lounge"],
    ...(portal.mystery ? [["mystery", "Mystery"]] : []),
  ];
  const tab = tabs.some(([k]) => k === params.get("tab")) ? params.get("tab") : "invitation";
  const go = (k) => { setParams({ tab: k }, { replace: true }); window.scrollTo({ top: 0 }); };

  const onRsvp = async (body) => {
    await api("put", "/rsvp", body);
    await reload();
  };
  const onVote = async (suspectId) => {
    await api("post", "/vote", { suspectId });
    await reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-ivory to-[#EFE7D8] pb-28 font-sans text-onyx sm:pb-16">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <Link to="/" className="font-display text-lg uppercase tracking-[0.1em] text-emerald-ink">Maison Intrigue</Link>
          <nav className="hidden gap-1 sm:flex">
            {tabs.map(([k, label]) => (
              <button key={k} type="button" onClick={() => go(k)}
                className={`rounded-full px-4 py-1.5 text-sm transition ${tab === k ? "bg-emerald-ink text-ivory" : "text-onyx/60 hover:text-emerald-ink"}`}>{label}</button>
            ))}
          </nav>
          <span className="text-xs text-stone sm:hidden">{portal.guest.firstName}</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 sm:px-5">
        {tab === "invitation" && <InvitationSection portal={portal} onRsvp={onRsvp} />}
        {tab === "programme" && <ProgrammeSection event={portal.event} />}
        {tab === "lounge" && <LoungeSection api={api} portal={portal} />}
        {tab === "mystery" && portal.mystery && <MysterySection mystery={portal.mystery} guest={portal.guest} onVote={onVote} reload={reload} />}
        <p className="mt-8 text-center text-xs text-stone">This page is personal to you, {portal.guest.firstName}. Please don&apos;t share the link.</p>
      </main>

      {/* Phone tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-black/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map(([k, label]) => (
            <button key={k} type="button" onClick={() => go(k)} aria-current={tab === k ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${tab === k ? "text-emerald-ink" : "text-stone"}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS[k]}</svg>
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default GuestPortalPage;
