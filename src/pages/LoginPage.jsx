import { useState, useContext } from "react";
import axios from "axios";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/auth.context";
import AuthShell, { authInput, authButton } from "../components/AuthShell";

const API_URL = import.meta.env.VITE_API_URL;

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { storeToken, authenticateUser } = useContext(AuthContext);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
      storeToken(data.authToken);
      authenticateUser();
      navigate("/dashboard");
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not log in. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Staff area"
      title="Welcome back."
      subtitle="For the Maison Intrigue team. Clients: your booking link is in your confirmation email."
      footer={<>New to the team? <Link to="/signup" className="font-semibold text-emerald-ink hover:underline">Request an account</Link></>}
    >
      {location.state?.message && (
        <p className="mb-5 rounded-xl bg-emerald-ink/5 px-4 py-3 text-sm text-emerald-ink ring-1 ring-emerald-ink/15" role="status">{location.state.message}</p>
      )}
      <form onSubmit={handleLoginSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-onyx/80">Email</span>
          <input type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInput} />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-baseline justify-between text-sm font-medium text-onyx/80">
            Password
            <Link to="/forgot-password" state={{ email }} className="text-xs font-semibold text-emerald-ink hover:underline">Forgot password?</Link>
          </span>
          <input type="password" name="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
        </label>
        {errorMessage && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200" role="alert">{errorMessage}</p>}
        <button type="submit" disabled={submitting} className={authButton}>{submitting ? "Logging in…" : "Log in"}</button>
      </form>
    </AuthShell>
  );
}

export default LoginPage;
