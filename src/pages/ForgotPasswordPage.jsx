import { useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import AuthShell, { authInput, authButton } from "../components/AuthShell";

const API_URL = import.meta.env.VITE_API_URL;

function ForgotPasswordPage() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/auth/forgot-password`, { email });
      setSent(true);
    } catch (error) {
      setErrorMessage(
        error.response?.status === 429
          ? "Too many attempts. Please wait a few minutes and try again."
          : error.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Password recovery"
      title="Forgot your password?"
      subtitle="Enter the email you signed up with and we'll send you a link to choose a new one."
      footer={<Link to="/login" className="font-semibold text-emerald-ink hover:underline">← Back to log in</Link>}
    >
      {sent ? (
        <div className="text-center" role="status">
          <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-emerald-ink text-xl text-gold">✓</div>
          <p className="font-display text-2xl text-emerald-ink">Check your inbox</p>
          <p className="mt-2 text-sm text-onyx/60">
            If an account exists for <span className="font-medium text-onyx">{email}</span>, a reset link is on its way. It expires in 30 minutes.
          </p>
          <button type="button" onClick={() => setSent(false)} className="mt-6 text-sm font-semibold text-emerald-ink hover:underline">
            Didn&apos;t get it? Send again
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-onyx/80">Email</span>
            <input type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInput} />
          </label>
          {errorMessage && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">{errorMessage}</p>}
          <button type="submit" disabled={submitting} className={authButton}>{submitting ? "Sending…" : "Send reset link"}</button>
        </form>
      )}
    </AuthShell>
  );
}

export default ForgotPasswordPage;
