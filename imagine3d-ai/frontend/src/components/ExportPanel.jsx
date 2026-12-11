import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { fetchModelFile, getApiErrorMessage } from "../services/api";

export default function ExportPanel({ glbUrl, disabled }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const handleDownload = async () => {
    if (!glbUrl) return;
    setError("");
    setDownloading(true);
    try {
      const blob = await fetchModelFile(glbUrl);
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = "model.glb";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 0);
    } catch (err) {
      setError(getApiErrorMessage(err, "The model download failed. Please try again."));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="w-full sm:w-auto">
      <button
        type="button"
        onClick={handleDownload}
        disabled={disabled || !glbUrl || downloading}
        className="btn-primary w-full sm:w-auto px-5 py-2.5 text-sm"
      >
        {downloading ? (
          <Loader2 size={16} className="animate-spin shrink-0" />
        ) : (
          <Download size={16} className="shrink-0" />
        )}
        <span>{downloading ? "Downloading…" : "Download GLB"}</span>
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-coral-text">{error}</p>}
    </div>
  );
}
