import { useState } from "react";
import { api, errorText, useLoad, PageHeader, Card, Button, Badge, Notice, Loading, Empty, Field, Toggle, inputClass, formatDate } from "../../components/backoffice/ui";

const PHOTOS = ["/images/amalfi.jpg", "/images/paris-ballroom.jpg", "/images/sahara.jpg", "/images/maldives.jpg", "/images/mystery-soiree.jpg", "/images/journal-behind-the-scenes.jpg"];
const CATEGORIES = ["Venues", "Behind the scenes", "Event stories", "Mystery", "Hosting"];
const BLANK = { title: "", category: "Venues", excerpt: "", coverImage: PHOTOS[0], message: "", published: false };

function Editor({ initial, onSaved, onCancel }) {
  const [p, setP] = useState({ ...BLANK, ...initial });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });

  const save = async (publish) => {
    setSaving(true);
    setError("");
    try {
      const body = { title: p.title, category: p.category, excerpt: p.excerpt, coverImage: p.coverImage, message: p.message, published: publish ?? p.published };
      const saved = p._id ? await api("put", `/manage/posts/${p._id}`, body) : await api("post", "/manage/posts", body);
      onSaved(saved, publish);
    } catch (err) { setError(errorText(err)); setSaving(false); }
  };

  return (
    <Card title={p._id ? "Edit article" : "New article"}>
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <Field label="Title"><input value={p.title} onChange={set("title")} className={`${inputClass} font-display !text-2xl`} placeholder="An evening at the edge of the Sahara" /></Field>
          <Field label="Summary" hint="One or two sentences for the Journal page."><textarea rows={2} maxLength={400} value={p.excerpt} onChange={set("excerpt")} className={inputClass} /></Field>
          <Field label="Article" hint="Leave a blank line between paragraphs."><textarea rows={16} value={p.message} onChange={set("message")} className={`${inputClass} leading-relaxed`} /></Field>
        </div>
        <div className="space-y-4">
          <Field label="Category"><input list="journal-cats" value={p.category} onChange={set("category")} className={inputClass} /></Field>
          <datalist id="journal-cats">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-onyx/60">Cover image</p>
            <div className="grid grid-cols-3 gap-2">
              {PHOTOS.map((src) => (
                <button key={src} type="button" onClick={() => setP({ ...p, coverImage: src })} aria-pressed={p.coverImage === src}
                  className={`aspect-[4/3] overflow-hidden rounded-lg ring-2 ${p.coverImage === src ? "ring-emerald-ink" : "ring-transparent"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }} />
                </button>
              ))}
            </div>
            <input value={p.coverImage} onChange={set("coverImage")} className={`${inputClass} mt-2 text-xs`} placeholder="…or paste an image URL" />
          </div>
          <Notice tone="red">{error}</Notice>
          <div className="flex flex-col gap-2">
            {p.published
              ? <><Button onClick={() => save(true)} disabled={saving}>Update published article</Button><Button variant="ghost" onClick={() => save(false)} disabled={saving}>Unpublish</Button></>
              : <><Button variant="gold" onClick={() => save(true)} disabled={saving || !p.title.trim()}>Publish</Button><Button variant="ghost" onClick={() => save(false)} disabled={saving || !p.title.trim()}>Save draft</Button></>}
            <Button variant="ghost" onClick={onCancel}>Close</Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function JournalAdmin() {
  const { data, error, loading, reload } = useLoad("/manage/posts");
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  if (loading) return <Loading />;
  const posts = data?.posts || [];

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This can't be undone.`)) return;
    try { await api("delete", `/manage/posts/${p._id}`); reload(); } catch (err) { setNotice(errorText(err)); }
  };

  return (
    <>
      <PageHeader eyebrow="Journal" title="Articles" subtitle="Stories, venues and behind-the-scenes pieces for the public Journal."
        actions={!editing && <><a href="/journal" target="_blank" rel="noreferrer"><Button variant="ghost">View Journal</Button></a><Button onClick={() => setEditing({})}>New article</Button></>} />
      <Notice tone="red">{error || notice}</Notice>
      {editing ? (
        <Editor initial={editing} onCancel={() => setEditing(null)} onSaved={(saved, publish) => { setEditing(null); setNotice(""); reload(); if (publish) window.open(`/journal/${saved.slug}`, "_blank"); }} />
      ) : posts.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((p) => (
            <Card key={p._id} className="flex gap-4">
              {p.coverImage && <img src={p.coverImage} alt="" className="h-24 w-28 shrink-0 rounded-xl object-cover" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">{p.published ? <Badge tone="green">Published</Badge> : <Badge tone="gray">Draft</Badge>}{p.category && <span className="text-xs text-stone">{p.category}</span>}</div>
                <p className="mt-1 font-display text-xl leading-tight text-emerald-ink">{p.title}</p>
                <p className="mt-1 text-xs text-stone">{p.userId?.name ? `${p.userId.name} · ` : ""}{p.published ? `Published ${formatDate(p.publishedAt)}` : `Edited ${formatDate(p.updatedAt)}`}</p>
                <div className="mt-2 flex gap-4 text-xs">
                  <button type="button" onClick={() => setEditing(p)} className="font-semibold text-emerald-ink hover:underline">Edit</button>
                  {p.published && <a href={`/journal/${p.slug}`} target="_blank" rel="noreferrer" className="text-emerald-ink hover:underline">View</a>}
                  <button type="button" onClick={() => remove(p)} className="text-stone hover:text-red-700">Delete</button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : <Empty>No articles yet. Write the first one: a venue story or a look behind the scenes.</Empty>}
    </>
  );
}

export default JournalAdmin;
