import type { MediaAsset, UploadOptions } from "@/types/media";

export type StorageProvider = "cloudinary" | "r2";

export function uploadPortfolioImage(
  file: File,
  options: UploadOptions = {},
): Promise<MediaAsset> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/uploads/cloudinary");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && options.onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100);
        options.onProgress(percent);
      }
    };

    xhr.onload = () => {
      let payload: unknown = null;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && payload) {
        resolve(payload as MediaAsset);
        return;
      }

      const message =
        typeof payload === "object" &&
        payload !== null &&
        "error" in payload &&
        typeof payload.error === "string"
          ? payload.error
          : `Upload failed with status ${xhr.status}`;
      reject(new Error(message));
    };

    xhr.onerror = () =>
      reject(new Error("Network error while uploading image."));
    xhr.send(formData);
  });
}
