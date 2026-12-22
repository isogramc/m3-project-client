import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { SiteHeader, SiteFooter } from "../components/SiteChrome";

const API_URL = import.meta.env.VITE_API_URL;
const date = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "");

function Cover({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-emerald-soft via-emerald-ink to-onyx ${className}`}>
      {src && !failed && <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
    </div>
  );
}

const Meta = ({ p, light }) => (
  <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${light ? "text-gold" : "text-gold"}`}>
    {[p.category, date(p.publishedAt), p.readingMinutes && `${p.readingMinutes} min read`].filter(Boolean).join(" · ")}
  </p>
);

// The public Journal: a featured story, then the rest in a grid.
function JournalPage() {
  const [posts, setPosts] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/posts`).then(({ data }) => setPosts((data.posts || []).filter((p) => p.title))).catch(() => { setFailed(true); setPosts([]); });
  }, []);

  const [featured, ...rest] = posts || [];

  return (
    <div className="min-h-screen bg-ivory font-sans text-onyx">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-6 pb-24 lg:px-10">
        <div className="max-w-2xl py-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">The Journal</p>
          <h1 className="font-display text-6xl leading-[1] text-emerald-ink lg:text-7xl">Notes from <em className="font-normal">behind the curtain.</em></h1>
          <p className="mt-5 text-lg text-onyx/60">Venues we love, evenings we&apos;ve staged, and the craft of hosting unforgettably.</p>
        </div>

        {posts === null && <p className="text-stone">Loading…</p>}
        {posts && !posts.length && (
          <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-black/5">
            <p className="font-display text-3xl text-emerald-ink">The first stories are on their way.</p>
            <p className="mt-2 text-onyx/60">{failed ? "We couldn't load the Journal just now. Please try again later." : "Check back soon for venue features and behind-the-scenes notes."}</p>
            <Link to="/book" className="mt-6 inline-block rounded-full bg-emerald-ink px-6 py-3 text-sm font-semibold text-ivory">Plan your event</Link>
          </div>
        )}

        {featured && (
          <Link to={`/journal/${featured.slug}`} className="group mb-16 grid overflow-hidden rounded-3xl bg-onyx text-ivory lg:grid-cols-[1.4fr_1fr]">
            <Cover src={featured.coverImage} alt={featured.title} className="aspect-[16/10] lg:aspect-auto lg:min-h-[460px]" />
            <div className="flex flex-col justify-center p-8 lg:p-12">
              <Meta p={featured} light />
              <h2 className="mt-4 font-display text-4xl leading-tight lg:text-5xl">{featured.title}</h2>
              {featured.excerpt && <p className="mt-4 leading-relaxed text-ivory/70">{featured.excerpt}</p>}
              <span className="mt-8 text-sm font-semibold text-gold">Read the story →</span>
            </div>
          </Link>
        )}

        {rest.length > 0 && (
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <Link key={p._id} to={`/journal/${p.slug}`} className="group">
                <Cover src={p.coverImage} alt={p.title} className="aspect-[4/3] rounded-3xl" />
                <div className="pt-5">
                  <Meta p={p} />
                  <h3 className="mt-2 font-display text-3xl leading-tight text-emerald-ink group-hover:underline">{p.title}</h3>
                  {p.excerpt && <p className="mt-2 line-clamp-3 text-onyx/60">{p.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default JournalPage;
