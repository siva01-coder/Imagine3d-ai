import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Box, Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "../context/auth-context";
import { getApiErrorMessage } from "../services/api";

export default function Login() {
  const { currentUser, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && currentUser) navigate("/workspace", { replace: true });
  }, [currentUser, loading, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate("/workspace", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to sign in. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-10">
          <div className="relative w-16 h-16 rounded-2xl bg-forest text-cream flex items-center justify-center mb-5 shadow-[var(--shadow-elevated)]">
            <Box size={30} strokeWidth={2} />
            <span aria-hidden="true" className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-coral ring-2 ring-cream" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-forest-deep">
            Imagine3D <span className="text-forest-hover font-medium">AI</span>
          </h1>
        </div>

        <div className="surface-card p-8 sm:p-10 space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-forest-hover mb-3">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-coral" />
              <Sparkles size={13} className="text-forest" />
              <span>AI-Powered 3D Studio</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-forest-deep">
              Welcome back
            </h2>
            <p className="text-sm text-ink-subtle mt-2 leading-relaxed">
              Sign in to create 3D models and access your history.
            </p>
          </div>

          {error && (
            <div role="alert" className="text-sm text-coral-text bg-coral-tint border border-coral/40 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-sm font-medium text-forest-deep">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-subtle bg-surface px-4 py-3 text-sm text-ink outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-sm font-medium text-forest-deep">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-subtle bg-surface px-4 py-3 pr-12 text-sm text-ink outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 inline-flex items-center px-4 text-ink-muted hover:text-forest"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={busy || loading} className="btn-primary w-full py-3 text-sm disabled:opacity-60">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="text-center text-sm text-ink-subtle">
            New to Imagine3D AI?{" "}
            <Link to="/register" className="font-semibold text-forest hover:text-forest-hover">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
