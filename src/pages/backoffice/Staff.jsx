import { useContext, useState } from "react";
import { AuthContext } from "../../context/auth.context";
import { api, errorText, useLoad, PageHeader, Card, Badge, Button, Notice, Loading, Empty, formatDate, inputClass } from "../../components/backoffice/ui";

const ROLE_TONE = { admin: "gold", staff: "green", pending: "red" };

function Staff() {
  const { user } = useContext(AuthContext);
  const { data, error, loading, reload } = useLoad("/users");
  const [notice, setNotice] = useState({ text: "", tone: "green" });

  if (user?.role !== "admin") return <Empty>Only admins can manage staff accounts.</Empty>;
  if (loading) return <Loading />;

  const users = [...(data?.users || [])].sort((a, b) => (a.role === "pending" ? -1 : 0) - (b.role === "pending" ? -1 : 0));
  const pending = users.filter((u) => u.role === "pending");

  const setRole = async (u, role) => {
    try {
      await api("put", `/users/${u._id}/role`, { role });
      setNotice({ text: role === "staff" && u.role === "pending" ? `${u.name} is approved.` : `${u.name} is now ${role}.`, tone: "green" });
      reload();
    } catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
  };
  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}'s account (${u.email})? This can't be undone.`)) return;
    try { await api("delete", `/users/${u._id}`); setNotice({ text: "Account deleted.", tone: "green" }); reload(); }
    catch (err) { setNotice({ text: errorText(err), tone: "red" }); }
  };

  return (
    <>
      <PageHeader eyebrow="Team" title="Staff" subtitle="Everyone with an account. New sign-ups wait here until you approve them." />
      <Notice tone="red">{error}</Notice>
      <Notice tone={notice.tone} onClose={() => setNotice({ text: "" })}>{notice.text}</Notice>

      {pending.length > 0 && (
        <Card title="Waiting for approval" className="mb-6 ring-gold/40">
          <ul className="divide-y divide-black/5">
            {pending.map((u) => (
              <li key={u._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span><strong>{u.name}</strong> <span className="text-sm text-stone">{u.email} · signed up {formatDate(u.createdAt)}</span></span>
                <span className="flex gap-2">
                  <Button onClick={() => setRole(u, "staff")}>Approve as staff</Button>
                  <Button variant="danger" onClick={() => remove(u)}>Not an employee</Button>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title="All accounts">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.1em] text-onyx/50">
              <tr><th className="py-2 pr-4 font-semibold">Name</th><th className="py-2 pr-4 font-semibold">Email</th><th className="py-2 pr-4 font-semibold">Role</th><th className="py-2" /></tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {users.map((u) => {
                const me = String(u._id) === String(user._id);
                return (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 font-medium">{u.name}{me && <span className="ml-2 text-xs text-stone">(you)</span>}</td>
                    <td className="py-3 pr-4 text-onyx/70">{u.email}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <Badge tone={ROLE_TONE[u.role]}>{u.role}</Badge>
                        {!me && (
                          <select aria-label={`Role for ${u.name}`} value={u.role} onChange={(e) => setRole(u, e.target.value)} className={`${inputClass} !w-auto !py-1 text-xs`}>
                            <option value="staff">Staff</option><option value="admin">Admin</option><option value="pending">Pending (no access)</option>
                          </select>
                        )}
                      </div>
                    </td>
                    <td className="py-3 text-right">{!me && <button type="button" onClick={() => remove(u)} className="text-xs text-stone hover:text-red-700">Delete</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export default Staff;
