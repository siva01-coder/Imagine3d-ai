import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Box, Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "../context/auth-context";
import { getApiErrorMessage } from "../services/api";

const isStrongPassword = (password) =>
  password.length >= 10 &&
  new TextEncoder().encode(password).length <= 72 &&
  /[a-z]/.test(password) &&
  /[A-Z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

export default function Register() {
  const { currentUser, loading, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && currentUser) navigate("/workspace", { replace: true });
  }, [currentUser, loading, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!isStrongPassword(password)) {
      setError("Use 10–72 bytes with lowercase, uppercase, a number, and a symbol.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate("/workspace", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to create your account. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-14 h-14 rounded-2xl bg-forest text-cream flex items-center justify-center mb-4 shadow-[var(--shadow-elevated)]">
            <Box size={27} strokeWidth={2} />
            <span aria-hidden="true" className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-coral ring-2 ring-cream" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-forest-deep">
            Imagine3D <span className="text-forest-hover font-medium">AI</span>
          </h1>
        </div>

        <div className="surface-card p-7 sm:p-9 space-y-5">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-forest-hover mb-2">
              <Sparkles size={13} className="text-forest" />
              <span>Join the studio</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-forest-deep">
              Create your account
            </h2>
            <p className="text-sm text-ink-subtle mt-2">
              Save your 3D creations and revisit them any time.
            </p>
          </div>

          {error && (
            <div role="alert" className="text-sm text-coral-text bg-coral-tint border border-coral/40 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1.5">
              <label htmlFor="register-name" className="block text-sm font-medium text-forest-deep">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-subtle bg-surface px-4 py-3 text-sm text-ink outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
                placeholder="Your name"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-email" className="block text-sm font-medium text-forest-deep">
                Email address
              </label>
              <input
                id="register-email"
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
              <label htmlFor="register-password" className="block text-sm font-medium text-forest-deep">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-subtle bg-surface px-4 py-3 pr-12 text-sm text-ink outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
                  placeholder="Create a strong password"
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
              <p className="text-xs text-ink-muted">
                At least 10 characters with uppercase, lowercase, a number, and a symbol.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-confirm-password" className="block text-sm font-medium text-forest-deep">
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showConfirmation ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full rounded-xl border border-subtle bg-surface px-4 py-3 pr-12 text-sm text-ink outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
                  placeholder="Enter your password again"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmation((visible) => !visible)}
                  className="absolute inset-y-0 right-0 inline-flex items-center px-4 text-ink-muted hover:text-forest"
                  aria-label={showConfirmation ? "Hide confirmation password" : "Show confirmation password"}
                  aria-pressed={showConfirmation}
                >
                  {showConfirmation ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={busy || loading} className="btn-primary w-full py-3 text-sm disabled:opacity-60">
              {busy ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="text-center text-sm text-ink-subtle">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-forest hover:text-forest-hover">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
