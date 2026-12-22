import { useState } from "react";
import { api, errorText, useLoad, Card, Button, Notice, Empty, inputClass } from "../../../components/backoffice/ui";

const ROLES = ["Planner", "Host", "Game master", "Concierge", "Front of house", "Bar", "Technician", "Actor"];

function TeamTab({ event, isAdmin, reload }) {
  const users = useLoad("/users");
  const [team, setTeam] = useState(event.team.map((t) => ({ userId: t.userId?._id || t.userId, name: t.userId?.name, email: t.userId?.email, role: t.role })));
  const [adding, setAdding] = useState({ userId: "", role: "Host" });
  const [notice, setNotice] = useState({ text: "", tone: "green" });
  const [saving, setSaving] = useState(false);

  const available = (users.data?.users || []).filter((u) => u.role !== "pending" && !team.some((t) => String(t.userId) === String(u._id)));
  const add = () => {
    const u = available.find((x) => String(x._id) === adding.userId);
    if (!u) return;
    setTeam([...team, { userId: u._id, name: u.name, email: u.email, role: adding.role }]);
    setAdding({ userId: "", role: adding.role });
  };
  const save = async () => {
    setSaving(true);
    try {
      await api("put", `/manage/events/${event._id}/team`, { team: team.map(({ userId, role }) => ({ userId, role })) });
      setNotice({ text: "Team saved. They can now open this event in their back office.", tone: "green" });
      reload();
    } catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <Notice tone={notice.tone} onClose={() => setNotice({ text: "" })}>{notice.text}</Notice>
      <Card title="On the day" actions={isAdmin && <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save team"}</Button>}>
        <p className="mb-4 text-sm text-onyx/60">Staff on the team can see this event, check guests in, post announcements and keep the lounge tidy.</p>
        {team.length ? (
          <ul className="divide-y divide-black/5">
            {team.map((t, i) => (
              <li key={t.userId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span><strong>{t.name || "Staff member"}</strong> <span className="text-sm text-stone">{t.email}</span></span>
                <span className="flex items-center gap-3">
                  {isAdmin ? (
                    <input list="team-roles" aria-label={`Role for ${t.name}`} value={t.role} onChange={(e) => setTeam(team.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))} className={`${inputClass} !w-44 !py-1.5`} />
                  ) : <span className="text-sm text-onyx/70">{t.role}</span>}
                  {isAdmin && <button type="button" onClick={() => setTeam(team.filter((_, j) => j !== i))} className="text-xs text-stone hover:text-red-700">Remove</button>}
                </span>
              </li>
            ))}
          </ul>
        ) : <Empty>No one on the team yet.</Empty>}
        <datalist id="team-roles">{ROLES.map((r) => <option key={r} value={r} />)}</datalist>

        {isAdmin && (
          <div className="mt-5 flex flex-wrap items-end gap-2 border-t border-black/5 pt-5">
            <select aria-label="Staff member" value={adding.userId} onChange={(e) => setAdding({ ...adding, userId: e.target.value })} className={`${inputClass} !w-56`}>
              <option value="">Choose a staff member…</option>
              {available.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
            </select>
            <input list="team-roles" aria-label="Role on the day" value={adding.role} onChange={(e) => setAdding({ ...adding, role: e.target.value })} className={`${inputClass} !w-44`} />
            <Button variant="ghost" onClick={add} disabled={!adding.userId}>Add</Button>
            {!available.length && <span className="text-xs text-stone">Everyone approved is already on the team. Approve new staff under Staff.</span>}
          </div>
        )}
      </Card>
    </div>
  );
}

export default TeamTab;
