import {
  Loader2,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertTriangle,
} from "lucide-react";

const STEPS = [
  "Uploading image…",
  "Removing background…",
  "Running TripoSR inference (CPU – this takes 2–5 min)…",
  "Extracting 3D mesh…",
  "Saving GLB file…",
];

export default function GenerationProgress({ status, error }) {
  if (status === "idle") return null;

  if (status === "error") {
    return (
      <div
        role="alert"
        className="status-banner flex items-start gap-3.5 p-5 rounded-2xl bg-coral-tint border border-coral/60"
      >
        <div className="w-8 h-8 rounded-lg bg-coral-light/65 text-coral-text flex items-center justify-center shrink-0">
          <XCircle size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-forest-deep">
            Generation failed
          </p>
          <p className="text-sm text-coral-text mt-1 leading-relaxed break-words">
            {error || "An unexpected error occurred."}
          </p>
        </div>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div
        role="status"
        className="status-banner flex items-start gap-3.5 p-5 rounded-2xl bg-forest-tint border border-forest/25"
      >
        <div className="w-8 h-8 rounded-lg bg-forest text-surface flex items-center justify-center shrink-0">
          <CheckCircle2 size={17} />
        </div>
        <div>
          <p className="text-sm font-semibold text-forest-deep">
            3D model generated successfully!
          </p>
          <p className="text-xs font-medium text-forest-hover mt-1">
            Interactive preview and GLB download are ready.
          </p>
        </div>
      </div>
    );
  }

  // status === "loading"
  return (
    <div
      role="status"
      aria-live="polite"
      className="status-banner surface-card border-forest/25 p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-forest-deep text-sm font-semibold">
          <Loader2 size={17} className="animate-spin text-forest shrink-0" />
          <span>Generating your 3D model…</span>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cream-muted border border-subtle text-forest shrink-0">
          Processing
        </span>
      </div>

      <div
        aria-hidden="true"
        className="h-1.5 w-full rounded-full bg-cream-muted progress-shimmer"
      />

      <ul className="space-y-2.5">
        {STEPS.map((step, i) => (
          <li
            key={i}
            className="flex items-start gap-2.5 text-xs sm:text-[13px] text-ink leading-snug"
          >
            <Clock3
              size={14}
              className="text-forest-hover shrink-0 mt-0.5"
            />
            <span>{step}</span>
          </li>
        ))}
      </ul>

      <div className="flex items-start gap-2 rounded-xl bg-coral-tint border border-coral-light px-3.5 py-2.5 text-xs font-medium text-coral-text leading-relaxed">
        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
        <span>CPU inference is slow. Please keep this tab open.</span>
      </div>
    </div>
  );
}
