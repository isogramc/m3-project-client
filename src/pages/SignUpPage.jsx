import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import AuthShell, { authInput, authButton } from "../components/AuthShell";

const API_URL = import.meta.env.VITE_API_URL;
const RULES = [
  { test: (p) => p.length >= 6, label: "At least 6 characters" },
  { test: (p) => /[a-z]/.test(p), label: "A lowercase letter" },
  { test: (p) => /[A-Z]/.test(p), label: "An uppercase letter" },
  { test: (p) => /\d/.test(p), label: "A number" },
];

// Accounts are for Maison Intrigue staff. New accounts wait until an admin approves them.
function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!RULES.every((r) => r.test(password))) return setErrorMessage("Your password doesn't meet all the requirements yet.");
    setErrorMessage("");
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API_URL}/auth/signup`, { name, email, password });
      const approved = data.user?.role === "admin";
      navigate("/login", {
        state: {
          message: approved
            ? "Your admin account is ready. Log in to continue."
            : "Thanks! An admin will approve your account. You can log in now, and you'll get access once you're approved.",
        },
      });
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not create the account. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Staff area"
      title="Join the team."
      subtitle="Accounts are for Maison Intrigue employees. An admin approves each new account. Booking an event? You don't need an account."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-emerald-ink hover:underline">Log in</Link></>}
    >
      <form onSubmit={handleSignupSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-onyx/80">Full name</span>
          <input name="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className={authInput} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-onyx/80">Work email</span>
          <input type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInput} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-onyx/80">Password</span>
          <input type="password" name="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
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
        {errorMessage && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">{errorMessage}</p>}
        <button type="submit" disabled={submitting} className={authButton}>{submitting ? "Creating account…" : "Request account"}</button>
      </form>
    </AuthShell>
  );
}

export default SignUpPage;
