import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft, Sparkles, Box, Settings2, Clock3, CheckCircle2, Loader2, History,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ImageUploader from "../components/ImageUploader";
import GenerationProgress from "../components/GenerationProgress";
import ModelViewer from "../components/ModelViewer";
import ExportPanel from "../components/ExportPanel";
import { fetchHistoricalModel, generateModel } from "../services/api";

export default function Workspace() {
  const location = useLocation();
  const historyItem = location.state?.historyItem ?? null;
  const historyId = historyItem?._id;

  const [file, setFile]     = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError]   = useState(null);
  const [glbUrl, setGlbUrl] = useState(null);
  const [viewingHistory, setViewingHistory] = useState(false);
  const historyModelUrl = useRef(null);

  // Load historical GLBs through the authenticated, owner-checked API.
  useEffect(() => {
    if (!historyId) return undefined;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (!active) return null;
        setGlbUrl(null);
        setStatus("loading");
        setViewingHistory(true);
        setError(null);
        return fetchHistoricalModel(historyId);
      })
      .then((modelBlob) => {
        if (!modelBlob) return;
        const modelUrl = URL.createObjectURL(modelBlob);
        if (!active) {
          URL.revokeObjectURL(modelUrl);
          return;
        }
        historyModelUrl.current = modelUrl;
        setGlbUrl(modelUrl);
        setStatus("done");
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.response?.data?.message || "Failed to load this saved model.");
        setStatus("error");
      });

    return () => {
      active = false;
      if (historyModelUrl.current) {
        URL.revokeObjectURL(historyModelUrl.current);
        historyModelUrl.current = null;
      }
    };
  }, [historyId]);

  useEffect(() => () => {
    if (historyModelUrl.current) URL.revokeObjectURL(historyModelUrl.current);
  }, []);

  const handleGenerate = async () => {
    if (!file) return;
    if (historyModelUrl.current) {
      URL.revokeObjectURL(historyModelUrl.current);
      historyModelUrl.current = null;
    }
    setStatus("loading");
    setError(null);
    setGlbUrl(null);
    setViewingHistory(false);

    try {
      const data = await generateModel(file);
      setGlbUrl(data.glb_url);
      setStatus("done");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Generation failed.";
      setError(msg);
      setStatus("error");
    }
  };

  const isLoading = status === "loading";

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-subtle hover:text-forest transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
          {viewingHistory && historyItem && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-forest-tint border border-forest/20 text-forest">
              <History size={13} />
              Viewing: {historyItem.originalImageName || "Saved model"}
            </span>
          )}
        </div>

        <div className="mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-forest-hover mb-2.5">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-coral" />
            <Sparkles size={14} className="text-forest" />
            <span>AI CREATION STUDIO</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
            3D Workspace
          </h1>
          <p className="text-ink-subtle mt-2.5 text-sm sm:text-base max-w-2xl">
            Upload your image and transform it into a 3D model.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="surface-card p-5 sm:p-6">
              <ImageUploader file={file} setFile={setFile} />
            </div>

            <div className="surface-card p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-cream-muted border border-subtle flex items-center justify-center text-forest shrink-0">
                  <Settings2 size={18} />
                </div>
                <h3 className="text-base font-semibold tracking-tight text-forest-deep">
                  Generation Settings
                </h3>
              </div>

              <div className="rounded-xl bg-cream border border-subtle p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-ink-subtle">Pipeline</span>
                  <span className="font-semibold text-forest-deep bg-surface border border-subtle px-2.5 py-0.5 rounded-full">
                    TripoSR • CPU
                  </span>
                </div>
                <p className="text-xs text-ink-subtle leading-relaxed">
                  Running TripoSR on CPU. Inference takes 2–5 minutes.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={!file || isLoading}
                className="btn-primary w-full py-3.5 px-5 text-sm sm:text-[15px]"
              >
                {isLoading ? (
                  <Loader2 size={18} className="animate-spin shrink-0" />
                ) : (
                  <Sparkles size={18} className="shrink-0" />
                )}
                <span>{isLoading ? "Generating…" : "Generate 3D Model"}</span>
              </button>
            </div>

            <GenerationProgress status={status} error={error} />
          </div>

          {/* Right panel */}
          <div className="lg:col-span-7">
            <div className="surface-card overflow-hidden flex flex-col">
              <div className="px-5 sm:px-6 py-4 border-b border-subtle bg-surface flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-cream-muted border border-subtle flex items-center justify-center text-forest shrink-0">
                    <Box size={18} />
                  </div>
                  <h3 className="text-base font-semibold tracking-tight text-forest-deep">
                    3D Model Preview
                  </h3>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border ${
                    status === "done"
                      ? "bg-forest-tint border-forest/20 text-forest"
                      : "bg-cream border-subtle text-ink-subtle"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full ${
                      status === "done"
                        ? "bg-forest"
                        : isLoading
                        ? "bg-coral animate-pulse"
                        : "bg-ink-muted/60"
                    }`}
                  />
                  {status === "done" ? "Model ready" : "Waiting for model"}
                </span>
              </div>

              <div className="h-[380px] sm:h-[480px] lg:h-[580px] bg-[radial-gradient(circle_at_50%_40%,#1B3028_0%,#14251F_75%)] relative">
                {glbUrl ? (
                  <ModelViewer glbUrl={glbUrl} />
                ) : (
                  <div className="absolute inset-0 studio-grid-bg flex items-center justify-center p-6 sm:p-10">
                    <div className="text-center max-w-sm">
                      <div className="relative w-20 h-20 rounded-2xl border border-cream/15 bg-dark-elevated flex items-center justify-center mx-auto mb-5 text-cream shadow-sm">
                        <Box size={38} strokeWidth={1.65} />
                        <span aria-hidden="true" className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-coral ring-4 ring-dark-surface" />
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-cream">
                        Your 3D model will appear here
                      </h3>
                      <p className="text-cream-muted/75 text-sm mt-2.5 leading-relaxed">
                        Upload an image and click Generate 3D Model.
                      </p>
                      <p className="text-xs text-cream-muted/50 mt-5">
                        Drag to rotate • Scroll to zoom
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-5 sm:px-6 py-4 border-t border-subtle bg-cream/65 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
                  {status === "done" ? (
                    <CheckCircle2 size={16} className="text-forest shrink-0" />
                  ) : (
                    <Clock3 size={16} className="text-ink-muted shrink-0" />
                  )}
                  <span className={status === "done" ? "font-medium text-forest-deep" : "text-ink-subtle"}>
                    {status === "done" ? (viewingHistory ? "Viewing saved model" : "Generation complete") : "No generation yet"}
                  </span>
                  {status === "done" && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-forest-tint border border-forest/20 text-forest text-xs font-medium">
                      Download available
                    </span>
                  )}
                </div>
                <ExportPanel glbUrl={glbUrl} disabled={status !== "done"} />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
