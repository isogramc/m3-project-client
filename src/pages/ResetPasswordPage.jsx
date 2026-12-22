import { useState } from "react";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthShell, { authInput, authButton } from "../components/AuthShell";

const API_URL = import.meta.env.VITE_API_URL;
const RULES = [
  { test: (p) => p.length >= 6, label: "At least 6 characters" },
  { test: (p) => /[a-z]/.test(p), label: "A lowercase letter" },
  { test: (p) => /[A-Z]/.test(p), label: "An uppercase letter" },
  { test: (p) => /\d/.test(p), label: "A number" },
];

function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const valid = RULES.every((r) => r.test(password));
  const matches = password && password === confirm;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!valid) return setErrorMessage("Your new password doesn't meet all the requirements yet.");
    if (!matches) return setErrorMessage("The two passwords don't match.");
    setErrorMessage("");
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API_URL}/auth/reset-password`, { token, password });
      navigate("/login", { replace: true, state: { message: data.message } });
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <AuthShell title="Link not valid" subtitle="This page needs the link from your reset email."
        footer={<Link to="/forgot-password" className="font-semibold text-emerald-ink hover:underline">Request a new link</Link>}>
        <p className="text-sm text-onyx/60">Open the most recent reset email and click its button, or request a new link below.</p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Password recovery"
      title="Choose a new password."
      footer={<Link to="/login" className="font-semibold text-emerald-ink hover:underline">← Back to log in</Link>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-onyx/80">New password</span>
          <input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
        </label>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          {RULES.map((r) => {
            const ok = r.test(password);
            return (
              <li key={r.label} className={`flex items-center gap-1.5 ${ok ? "text-emerald-ink" : "text-stone"}`}>
                <span className={`grid size-4 place-items-center rounded-full text-[10px] ${ok ? "bg-emerald-ink text-ivory" : "ring-1 ring-stone/50"}`}>{ok ? "✓" : ""}</span>
                {r.label}
              </li>
            );
          })}
        </ul>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-onyx/80">Confirm new password</span>
          <input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={authInput} />
          {confirm && !matches && <span className="mt-1.5 block text-xs text-red-700">Passwords don&apos;t match</span>}
        </label>
        {errorMessage && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">{errorMessage}</p>}
        <button type="submit" disabled={submitting} className={authButton}>{submitting ? "Saving…" : "Save new password"}</button>
      </form>
    </AuthShell>
  );
}

export default ResetPasswordPage;
