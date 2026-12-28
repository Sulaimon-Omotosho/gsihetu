export type StorageProvider = "cloudinary" | "r2";

export interface MediaAsset {
  provider: StorageProvider;
  key: string; // Cloudinary public_id now, R2 object key later
  url: string; // secure_url now, R2 public URL later
}

export interface UploadOptions {
  onProgress?: (percent: number) => void;
}
