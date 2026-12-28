"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { uploadPortfolioImage } from "@/lib/upload-media";
import type { MediaAsset } from "@/types/media";

const ACCEPTED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

interface DropzoneUploaderProps {
  onUploaded?: (asset: MediaAsset) => void;
  initialAsset?: MediaAsset | null;
}

export function DropzoneUploader({
  onUploaded,
  initialAsset = null,
}: DropzoneUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialAsset?.url ?? null,
  );
  const [uploadedAsset, setUploadedAsset] = useState<MediaAsset | null>(
    initialAsset,
  );
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Clean up object URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const startUpload = useCallback(
    async (file: File) => {
      if (!ACCEPTED_TYPES.has(file.type)) {
        setError("Unsupported format. Use JPEG, PNG, WebP, or AVIF.");
        return;
      }
      if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
        setError("Image must be smaller than 10 MB.");
        return;
      }

      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }

      const objectUrl = URL.createObjectURL(file);
      setSelectedFile(file);
      setPreviewUrl(objectUrl);
      setError(null);
      setProgress(0);
      setIsUploading(true);

      try {
        const asset = await uploadPortfolioImage(file, {
          onProgress: (percent) => setProgress(percent),
        });
        setUploadedAsset(asset);
        setProgress(100);
        onUploaded?.(asset);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed.");
        setProgress(0);
      } finally {
        setIsUploading(false);
      }
    },
    [onUploaded, previewUrl],
  );

  function handleFileInput(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      void startUpload(file);
    }
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!isUploading) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (isUploading) return;

    const file = event.dataTransfer.files?.[0];
    if (file) {
      void startUpload(file);
    }
  }

  function handleClear() {
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadedAsset(null);
    setProgress(0);
    setError(null);
  }

  return (
    <div className="w-full max-w-xl space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-disabled={isUploading}
        onClick={() => !isUploading && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isUploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={[
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition",
          isDragging
            ? "border-neutral-900 bg-neutral-100"
            : "border-neutral-300 bg-neutral-50 hover:border-neutral-500",
          isUploading ? "cursor-not-allowed opacity-75" : "",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleFileInput}
          disabled={isUploading}
          className="hidden"
        />

        {previewUrl ? (
          <div className="w-full space-y-3">
            <div className="relative mx-auto aspect-video w-full overflow-hidden rounded-lg bg-neutral-200">
              {/* Local blob preview before/during upload; swap to next/image for persisted URLs */}
              <img
                src={previewUrl}
                alt={selectedFile?.name ?? "Portfolio preview"}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="truncate text-xs text-neutral-600">
              {selectedFile
                ? `${selectedFile.name} (${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)`
                : "Current image"}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="text-sm font-medium text-neutral-800">
              Drag and drop an image here, or click to browse
            </p>
            <p className="text-xs text-neutral-500">
              JPEG, PNG, WebP, or AVIF up to 10 MB
            </p>
          </div>
        )}
      </div>

      {(isUploading || progress > 0) && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-neutral-600">
            <span>
              {isUploading ? "Uploading image..." : "Upload complete"}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
            <div
              className="h-full bg-neutral-900 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <span>{error}</span>
          {selectedFile && !isUploading && (
            <button
              type="button"
              onClick={() => void startUpload(selectedFile)}
              className="font-medium underline"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {uploadedAsset && !isUploading && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-700">
          <span className="truncate">
            Saved ({uploadedAsset.provider}): {uploadedAsset.url}
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="shrink-0 font-medium text-neutral-600 hover:text-neutral-900"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
