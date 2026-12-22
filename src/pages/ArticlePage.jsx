import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { SiteHeader, SiteFooter } from "../components/SiteChrome";

const API_URL = import.meta.env.VITE_API_URL;

function ArticlePage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/posts/by-slug/${encodeURIComponent(slug)}`).then(({ data }) => {
      setPost(data);
      document.title = `${data.title} — Maison Intrigue Journal`;
    }).catch(() => setMissing(true));
  }, [slug]);

  const paragraphs = String(post?.message || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <div className="min-h-screen bg-ivory font-sans text-onyx">
      <SiteHeader />
      {missing && (
        <main className="mx-auto max-w-2xl px-6 py-24 text-center">
          <p className="font-display text-4xl text-emerald-ink">This story isn&apos;t here.</p>
          <Link to="/journal" className="mt-6 inline-block text-sm font-semibold text-emerald-ink hover:underline">← Back to the Journal</Link>
        </main>
      )}
      {!post && !missing && <p className="py-24 text-center text-stone">Loading…</p>}
      {post && (
        <article className="pb-24">
          <header className="mx-auto max-w-3xl px-6 pb-10 pt-16 text-center">
            <Link to="/journal" className="text-xs font-semibold uppercase tracking-[0.25em] text-gold hover:underline">The Journal{post.category ? ` · ${post.category}` : ""}</Link>
            <h1 className="mt-5 font-display text-5xl leading-[1.05] text-emerald-ink lg:text-6xl">{post.title}</h1>
            {post.excerpt && <p className="mx-auto mt-5 max-w-2xl text-xl leading-relaxed text-onyx/60">{post.excerpt}</p>}
            <p className="mt-6 text-sm text-stone">
              {post.userId?.name && <>By {post.userId.name} · </>}
              {post.publishedAt && new Date(post.publishedAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </header>
          {post.coverImage && (
            <div className="mx-auto max-w-6xl px-6">
              <img src={post.coverImage} alt="" className="aspect-[16/8] w-full rounded-3xl object-cover" />
            </div>
          )}
          <div className="mx-auto mt-14 max-w-2xl px-6 text-lg leading-[1.8] text-onyx/80">
            {paragraphs.map((p, i) => (
              <p key={i} className={`mb-6 whitespace-pre-line ${i > 0 ? "clear-left" : ""} ${i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.85] first-letter:text-emerald-ink" : ""}`}>{p}</p>
            ))}
          </div>
          <div className="mx-auto mt-16 max-w-2xl border-t border-gold/40 px-6 pt-10 text-center">
            <p className="font-display text-3xl text-emerald-ink">Planning an evening of your own?</p>
            <Link to="/book" className="mt-5 inline-block rounded-full bg-emerald-ink px-7 py-3 text-sm font-semibold text-ivory hover:bg-emerald-soft">Check availability</Link>
          </div>
        </article>
      )}
      <SiteFooter />
    </div>
  );
}

export default ArticlePage;
