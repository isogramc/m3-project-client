import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, errorText, Card, Button, Notice, Field, Toggle, inputClass, toInputDateTime, fromInputDateTime } from "../../../components/backoffice/ui";
import { EVENT_TYPES } from "../EventForm";

const MENUS = ["Cocktail", "Plated", "Buffet", "Tapas", "Other"];

function DetailsTab({ event, isAdmin, reload }) {
  const navigate = useNavigate();
  const [f, setF] = useState({
    name: event.name || "", eventType: event.eventType || "Corporate", mode: event.mode || "standard",
    date: toInputDateTime(event.date), location: event.location || "", address: event.address || "",
    dressCode: event.dressCode || "", numberOfGuests: event.numberOfGuests || "", budget: event.budget || "",
    menu: event.menu || "", welcomeMessage: event.welcomeMessage || "", loungeOpen: event.loungeOpen !== false,
    agenda: event.agenda?.length ? event.agenda : [],
  });
  const [notice, setNotice] = useState({ text: "", tone: "green" });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setAgenda = (i, k, v) => setF({ ...f, agenda: f.agenda.map((a, j) => (j === i ? { ...a, [k]: v } : a)) });
  const ro = !isAdmin;

  const save = async () => {
    setSaving(true);
    try {
      await api("put", `/manage/events/${event._id}`, {
        ...f,
        date: fromInputDateTime(f.date),
        numberOfGuests: f.numberOfGuests ? Number(f.numberOfGuests) : "",
        budget: f.budget ? Number(f.budget) : "",
        menu: f.menu || "",
        agenda: f.agenda.filter((a) => a.title?.trim()),
      });
      setNotice({ text: "Saved. Guests see the changes in their portal straight away.", tone: "green" });
      reload();
    } catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
    finally { setSaving(false); }
  };
  const remove = async () => {
    if (!window.confirm(`Delete "${event.name}" with all its guests, messages, characters and clues? This can't be undone.`)) return;
    try { await api("delete", `/manage/events/${event._id}`); navigate("/dashboard/events"); }
    catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
  };

  return (
    <div className="space-y-6">
      <Notice tone={notice.tone} onClose={() => setNotice({ text: "" })}>{notice.text}</Notice>
      {ro && <Notice>Only admins can change event details. You can see everything here.</Notice>}

      <Card title="The essentials">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Event name" className="sm:col-span-2 lg:col-span-3"><input disabled={ro} value={f.name} onChange={set("name")} className={inputClass} /></Field>
          <Field label="Type"><select disabled={ro} value={f.eventType} onChange={set("eventType")} className={inputClass}>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Mystery game"><select disabled={ro} value={f.mode} onChange={set("mode")} className={inputClass}><option value="standard">Off</option><option value="mystery">On</option></select></Field>
          <Field label="Date and start time"><input disabled={ro} type="datetime-local" value={f.date} onChange={set("date")} className={inputClass} /></Field>
          <Field label="Venue"><input disabled={ro} value={f.location} onChange={set("location")} className={inputClass} /></Field>
          <Field label="Address" className="lg:col-span-2"><input disabled={ro} value={f.address} onChange={set("address")} className={inputClass} /></Field>
          <Field label="Dress code"><input disabled={ro} value={f.dressCode} onChange={set("dressCode")} className={inputClass} placeholder="e.g. Black tie" /></Field>
          <Field label="Expected guests"><input disabled={ro} type="number" min="1" value={f.numberOfGuests} onChange={set("numberOfGuests")} className={inputClass} /></Field>
          <Field label="Menu"><select disabled={ro} value={f.menu} onChange={set("menu")} className={inputClass}><option value="">Not decided</option>{MENUS.map((m) => <option key={m}>{m}</option>)}</select></Field>
          {isAdmin && <Field label="Budget (internal)"><input type="number" min="0" value={f.budget} onChange={set("budget")} className={inputClass} /></Field>}
        </div>
      </Card>

      <Card title="What guests see">
        <Field label="Welcome message" hint="Shown at the top of each guest's portal and in the invitation email.">
          <textarea disabled={ro} rows={4} value={f.welcomeMessage} onChange={set("welcomeMessage")} className={inputClass} />
        </Field>
        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-onyx/60">Agenda</p>
          <div className="space-y-2">
            {f.agenda.map((a, i) => (
              <div key={i} className="grid grid-cols-[90px_1fr] gap-2 sm:grid-cols-[90px_1fr_1.4fr_auto]">
                <input disabled={ro} aria-label="Time" value={a.time || ""} onChange={(e) => setAgenda(i, "time", e.target.value)} className={inputClass} placeholder="19:30" />
                <input disabled={ro} aria-label="What happens" value={a.title || ""} onChange={(e) => setAgenda(i, "title", e.target.value)} className={inputClass} placeholder="Champagne reception" />
                <input disabled={ro} aria-label="Details" value={a.details || ""} onChange={(e) => setAgenda(i, "details", e.target.value)} className={`${inputClass} col-span-2 sm:col-span-1`} placeholder="Details (optional)" />
                {!ro && <button type="button" onClick={() => setF({ ...f, agenda: f.agenda.filter((_, j) => j !== i) })} className="text-xs text-stone hover:text-red-700">Remove</button>}
              </div>
            ))}
            {!f.agenda.length && <p className="text-sm text-stone">No agenda yet.</p>}
          </div>
          {!ro && <Button variant="ghost" className="mt-3" onClick={() => setF({ ...f, agenda: [...f.agenda, { time: "", title: "", details: "" }] })}>Add a moment</Button>}
        </div>
        <div className="mt-5 border-t border-black/5 pt-5">
          <Toggle disabled={ro} checked={f.loungeOpen} onChange={(v) => setF({ ...f, loungeOpen: v })} label="Lounge open: attending guests can post messages" />
        </div>
      </Card>

      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
          <Button variant="danger" onClick={remove}>Delete event</Button>
        </div>
      )}
    </div>
  );
}

export default DetailsTab;
