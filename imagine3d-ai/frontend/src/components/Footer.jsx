import { Box } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-subtle bg-cream-muted/65">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <Link to="/" className="inline-flex items-center gap-2.5 w-fit">
            <span className="w-8 h-8 rounded-lg bg-forest text-cream flex items-center justify-center">
              <Box size={17} strokeWidth={2} />
            </span>
            <span className="text-base font-semibold tracking-tight text-forest-deep">
              Imagine3D<span className="text-forest-hover font-medium"> AI</span>
            </span>
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm text-ink-subtle"
          >
            <Link to="/" className="hover:text-forest transition-colors">
              Home
            </Link>
            <a href="/#features" className="hover:text-forest transition-colors">
              Features
            </a>
            <a href="/#how-it-works" className="hover:text-forest transition-colors">
              How it works
            </a>
            <Link to="/workspace" className="hover:text-forest transition-colors">
              Workspace
            </Link>
          </nav>
        </div>

        <div className="pt-6 border-t border-subtle flex flex-col sm:flex-row justify-between gap-3 text-sm text-ink-subtle">
          <p>© 2026 Imagine3D AI. Built with AI and creativity.</p>
          <p>Transforming imagination into reality.</p>
        </div>
      </div>
    </footer>
  );
}
