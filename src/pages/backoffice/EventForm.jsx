import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, errorText, PageHeader, Card, Button, Notice, Field, inputClass, fromInputDateTime } from "../../components/backoffice/ui";

export const EVENT_TYPES = ["Corporate", "Gala", "Retreat", "Mystery Soirée", "Wedding", "Birthday", "Other"];

// Creates a new event; everything else (guests, agenda, team…) is added on the event's page.
function EventForm() {
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", eventType: "Gala", mode: "standard", date: "", location: "", numberOfGuests: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ev = await api("post", "/manage/events", { ...f, date: fromInputDateTime(f.date), numberOfGuests: f.numberOfGuests ? Number(f.numberOfGuests) : undefined });
      navigate(`/dashboard/events/${ev._id}`);
    } catch (err) { setError(errorText(err)); setSaving(false); }
  };

  return (
    <>
      <PageHeader eyebrow="Events" title="New event" subtitle="Start with the essentials. You'll add guests, the agenda and the team next." />
      <Card className="max-w-2xl">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Event name" className="sm:col-span-2"><input required value={f.name} onChange={set("name")} className={inputClass} placeholder="e.g. Aurelle Group — Winter Gala" /></Field>
          <Field label="Type"><select value={f.eventType} onChange={(e) => setF({ ...f, eventType: e.target.value, mode: e.target.value === "Mystery Soirée" ? "mystery" : f.mode })} className={inputClass}>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Mystery game" hint="Characters, timed clues and a final vote"><select value={f.mode} onChange={set("mode")} className={inputClass}><option value="standard">Off</option><option value="mystery">On</option></select></Field>
          <Field label="Date and start time"><input type="datetime-local" value={f.date} onChange={set("date")} className={inputClass} /></Field>
          <Field label="Expected guests"><input type="number" min="1" value={f.numberOfGuests} onChange={set("numberOfGuests")} className={inputClass} /></Field>
          <Field label="Venue" className="sm:col-span-2"><input value={f.location} onChange={set("location")} className={inputClass} placeholder="e.g. Hôtel de la Marine, Paris" /></Field>
          <div className="sm:col-span-2"><Notice tone="red">{error}</Notice></div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create event"}</Button>
            <Link to="/dashboard/events"><Button variant="ghost">Cancel</Button></Link>
          </div>
        </form>
      </Card>
    </>
  );
}

export default EventForm;
