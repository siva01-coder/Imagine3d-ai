import { Download, Loader2 } from "lucide-react";
import { useState } from "react";

export default function ExportPanel({ glbUrl, disabled }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!glbUrl) return;
    setDownloading(true);
    try {
      const res = await fetch(glbUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = "model.glb";
      a.click();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("[download] Failed:", err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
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
  );
}
