import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock3, Box, Download, Trash2, Eye, ChevronLeft, ChevronRight, AlertTriangle,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  deleteGeneration,
  downloadHistoricalModel,
  fetchHistory,
  getApiErrorMessage,
} from "../services/api";

function SkeletonCard() {
  return (
    <div className="surface-card p-5 space-y-3 animate-pulse">
      <div className="h-36 rounded-xl bg-cream-muted" />
      <div className="h-4 w-3/4 rounded bg-cream-muted" />
      <div className="h-3 w-1/2 rounded bg-cream-muted" />
      <div className="flex gap-2 pt-1">
        <div className="h-8 flex-1 rounded-lg bg-cream-muted" />
        <div className="h-8 w-8 rounded-lg bg-cream-muted" />
        <div className="h-8 w-8 rounded-lg bg-cream-muted" />
      </div>
    </div>
  );
}

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function History() {
  const navigate = useNavigate();
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [total, setTotal]     = useState(0);
  const [deleting, setDeleting] = useState(null);
  const [downloading, setDownloading] = useState(null);

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchHistory(p, 12);
      setItems(res.data);
      setPage(res.page);
      setPages(res.pages);
      setTotal(res.total);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load history."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) load(1);
    });
    return () => { active = false; };
  }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this generation?")) return;
    setDeleting(id);
    try {
      await deleteGeneration(id);
      setItems((prev) => prev.filter((g) => g._id !== id));
      setTotal((t) => t - 1);
    } catch {
      alert("Failed to delete.");
    } finally {
      setDeleting(null);
    }
  };

  const handleDownload = async (gen) => {
    setDownloading(gen._id);
    setError(null);
    try {
      const blob = await downloadHistoricalModel(gen._id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      const fileName = (gen.originalImageName || "model").replace(/\.[^.]+$/, "") || "model";
      anchor.href = url;
      anchor.download = `${fileName}.glb`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Failed to download this model."));
    } finally {
      setDownloading(null);
    }
  };

  const handleView = (gen) => {
    navigate("/workspace", { state: { historyItem: gen } });
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-forest-hover mb-2.5">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-coral" />
            <Clock3 size={14} className="text-forest" />
            <span>GENERATION HISTORY</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
            Your 3D Models
          </h1>
          {!loading && total > 0 && (
            <p className="text-ink-subtle mt-2 text-sm">
              {total} generation{total !== 1 ? "s" : ""} saved
            </p>
          )}
        </div>

        {error && (
          <div role="alert" className="flex items-center gap-3 p-4 rounded-xl bg-coral-tint border border-coral/40 text-coral-text text-sm mb-6">
            <AlertTriangle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-2xl bg-cream-muted border border-subtle flex items-center justify-center text-ink-muted mb-5">
              <Box size={36} strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-forest-deep mb-2">No generations yet</h3>
            <p className="text-sm text-ink-subtle mb-6 max-w-xs">
              Generate your first 3D model from the Workspace.
            </p>
            <button
              onClick={() => navigate("/workspace")}
              className="btn-primary px-6 py-2.5 text-sm"
            >
              Go to Workspace
            </button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {items.map((gen) => (
                <div key={gen._id} className="surface-card-interactive p-5 flex flex-col gap-3">
                  {/* Thumbnail placeholder */}
                  <div className="h-36 rounded-xl bg-[radial-gradient(circle_at_50%_40%,#1B3028_0%,#14251F_75%)] studio-grid-bg flex items-center justify-center">
                    <Box size={32} strokeWidth={1.5} className="text-cream/40" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-forest-deep truncate" title={gen.originalImageName}>
                      {gen.originalImageName || "Untitled"}
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">{formatDate(gen.createdAt)}</p>
                    {gen.fileSize > 0 && (
                      <p className="text-xs text-ink-muted">{formatSize(gen.fileSize)}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleView(gen)}
                      className="btn-primary flex-1 py-2 text-xs gap-1.5"
                    >
                      <Eye size={13} />
                      View Model
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(gen)}
                      disabled={downloading === gen._id}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-subtle bg-surface hover:bg-cream-muted hover:border-forest/30 text-ink-subtle hover:text-forest transition-colors"
                      title={downloading === gen._id ? "Downloading GLB" : "Download GLB"}
                      aria-label={downloading === gen._id ? "Downloading GLB" : "Download GLB"}
                    >
                      <Download size={15} />
                    </button>

                    <button
                      onClick={() => handleDelete(gen._id)}
                      disabled={deleting === gen._id}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-subtle bg-surface hover:bg-coral-tint hover:border-coral/40 text-ink-subtle hover:text-coral-text transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-10">
                <button
                  onClick={() => load(page - 1)}
                  disabled={page <= 1}
                  className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Prev
                </button>
                <span className="text-sm text-ink-subtle">
                  Page {page} of {pages}
                </span>
                <button
                  onClick={() => load(page + 1)}
                  disabled={page >= pages}
                  className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
