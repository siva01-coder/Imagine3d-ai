import { useState } from "react";
import { Box, Sparkles, Menu, X, Clock3, LogOut } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth-context";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isHome      = location.pathname === "/";
  const isWorkspace = location.pathname === "/workspace";
  const isHistory   = location.pathname === "/history";

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      window.alert("Unable to sign out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-subtle bg-cream/92 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="max-w-7xl mx-auto px-5 sm:px-8 h-18 sm:h-20 flex items-center justify-between gap-6"
      >
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 shrink-0 group"
        >
          <div className="relative w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center transition-colors duration-200 group-hover:bg-forest-hover">
            <Box size={21} strokeWidth={2} />
            <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-coral ring-2 ring-cream" />
          </div>
          <span className="text-lg sm:text-xl font-semibold tracking-tight text-forest-deep">
            Imagine3D<span className="text-forest-hover font-medium"> AI</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-9 text-sm font-medium">
          <Link to="/" className={`py-1.5 transition-colors duration-150 ${isHome ? "text-forest font-semibold" : "text-ink-subtle hover:text-forest"}`}>
            Home
          </Link>
          <a href="/#features" className="py-1.5 text-ink-subtle hover:text-forest transition-colors duration-150">
            Features
          </a>
          <a href="/#how-it-works" className="py-1.5 text-ink-subtle hover:text-forest transition-colors duration-150">
            How it works
          </a>
          {currentUser && (
            <Link to="/history" className={`py-1.5 transition-colors duration-150 ${isHistory ? "text-forest font-semibold" : "text-ink-subtle hover:text-forest"}`}>
              History
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <Link
                to="/workspace"
                onClick={() => setMobileOpen(false)}
                className={`btn-primary px-4 sm:px-5 py-2.5 text-sm ${isWorkspace ? "ring-2 ring-forest/20 ring-offset-2 ring-offset-cream" : ""}`}
              >
                <Sparkles size={15} />
                <span className="hidden sm:inline">{isWorkspace ? "Workspace" : "Workspace"}</span>
              </Link>

              {/* User menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-xl border border-subtle bg-surface hover:bg-cream-muted transition-colors"
                  aria-expanded={userMenuOpen}
                >
                  {currentUser.profilePicture ? (
                    <img src={currentUser.profilePicture} alt={currentUser.name} className="w-7 h-7 rounded-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-forest text-cream flex items-center justify-center text-xs font-semibold">
                      {currentUser.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="hidden sm:inline text-sm font-medium text-forest-deep max-w-[120px] truncate">
                    {currentUser.name}
                  </span>
                </button>

                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 top-full mt-2 z-20 w-52 surface-card py-1.5 shadow-[var(--shadow-elevated)]">
                      <div className="px-4 py-2.5 border-b border-subtle">
                        <p className="text-sm font-semibold text-forest-deep truncate">{currentUser.name}</p>
                        <p className="text-xs text-ink-muted truncate">{currentUser.email}</p>
                      </div>
                      <Link
                        to="/history"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-cream-muted hover:text-forest transition-colors"
                      >
                        <Clock3 size={15} />
                        Generation History
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-coral-text hover:bg-coral-tint transition-colors"
                      >
                        <LogOut size={15} />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="btn-primary px-4 sm:px-5 py-2.5 text-sm"
            >
              <Sparkles size={15} />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-subtle bg-surface text-ink hover:bg-cream-muted hover:text-forest transition-colors"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div
        id="mobile-navigation"
        className={`md:hidden overflow-hidden transition-all duration-200 ease-out border-subtle ${mobileOpen ? "max-h-80 border-t opacity-100" : "max-h-0 border-t-0 opacity-0"}`}
      >
        <div className="px-5 py-4 bg-cream space-y-1.5">
          <Link to="/" onClick={() => setMobileOpen(false)} className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${isHome ? "bg-forest-tint text-forest font-semibold" : "text-ink-subtle hover:bg-cream-muted hover:text-forest"}`}>
            Home
          </Link>
          <a href="/#features" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-medium text-ink-subtle hover:bg-cream-muted hover:text-forest transition-colors">
            Features
          </a>
          <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-medium text-ink-subtle hover:bg-cream-muted hover:text-forest transition-colors">
            How it works
          </a>
          {currentUser && (
            <Link to="/history" onClick={() => setMobileOpen(false)} className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${isHistory ? "bg-forest-tint text-forest font-semibold" : "text-ink-subtle hover:bg-cream-muted hover:text-forest"}`}>
              History
            </Link>
          )}
          {currentUser && (
            <Link to="/workspace" onClick={() => setMobileOpen(false)} className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${isWorkspace ? "bg-forest-tint text-forest font-semibold" : "text-ink-subtle hover:bg-cream-muted hover:text-forest"}`}>
              Workspace
            </Link>
          )}
          {currentUser ? (
            <button onClick={handleLogout} className="w-full text-left block px-4 py-2.5 rounded-xl text-sm font-medium text-coral-text hover:bg-coral-tint transition-colors">
              Sign out
            </button>
          ) : (
            <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-medium text-ink-subtle hover:bg-cream-muted hover:text-forest transition-colors">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
