import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  Image as ImageIcon,
  X,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

export default function ImageUploader({ file, setFile }) {
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0]);
      }
    },
    [setFile]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold tracking-tight text-forest-deep">
          Upload Image
        </h3>
        <span className="text-xs font-medium text-ink-subtle bg-cream border border-subtle px-2.5 py-1 rounded-full">
          PNG / JPG • Max 10 MB
        </span>
      </div>

      <div
        {...getRootProps()}
        className={`rounded-xl border-2 border-dashed p-5 sm:p-6 transition-all duration-200 min-h-[260px] flex items-center justify-center ${
          isDragActive
            ? "border-forest bg-forest-tint ring-4 ring-forest/10"
            : "border-[#B8C6BA] bg-cream/75 hover:border-forest-hover hover:bg-cream-muted/70"
        }`}
      >
        <input {...getInputProps()} />

        {file && previewUrl ? (
          <div className="w-full status-banner">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-forest-tint border border-forest/20 text-forest text-xs font-medium">
                <CheckCircle2 size={13} className="shrink-0" />
                Image selected
              </span>
            </div>

            <div className="relative rounded-xl border border-subtle bg-surface p-3 shadow-xs">
              <img
                src={previewUrl}
                alt="Uploaded object"
                className="w-full h-52 object-contain rounded-lg"
              />

              <button
                type="button"
                onClick={() => setFile(null)}
                className="absolute top-2.5 right-2.5 p-2 rounded-lg bg-surface/95 border border-subtle text-ink-subtle hover:bg-coral-tint hover:border-coral hover:text-coral-text shadow-xs transition-colors"
                aria-label="Remove image"
                title="Remove image"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 mt-4 pt-3.5 border-t border-subtle">
              <div className="min-w-0">
                <p className="text-sm font-medium text-forest-deep truncate max-w-[180px] sm:max-w-[220px]">
                  {file.name}
                </p>
                <p className="text-xs text-ink-muted tabular-nums mt-0.5">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>

              <button
                type="button"
                onClick={open}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle bg-surface hover:bg-cream-muted hover:border-forest/35 text-forest text-xs font-semibold shrink-0 transition-colors cursor-pointer"
              >
                <RefreshCw size={13} />
                <span>Replace</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center max-w-xs mx-auto py-2">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-surface border border-subtle shadow-xs flex items-center justify-center text-forest">
              <Upload size={25} strokeWidth={1.85} />
            </div>

            <h3 className="font-semibold text-base text-forest-deep">
              {isDragActive ? "Drop your image here" : "Upload your image"}
            </h3>

            <p className="text-sm text-ink-subtle mt-1.5 leading-relaxed">
              Drag and drop your image here
            </p>

            <button
              type="button"
              onClick={open}
              className="btn-primary mt-5 w-full sm:w-auto px-5 py-2.5 text-sm"
            >
              Browse Files
            </button>

            <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-ink-subtle">
              <ImageIcon size={14} className="text-forest-hover shrink-0" />
              <span>PNG, JPG, JPEG</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
