export type UploadFolder = "portfolio" | "blog" | "avatars";

export interface PresignResponse {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  headers: Record<string, string>;
}

export interface UploadResult {
  key: string;
  publicUrl: string;
}

export async function uploadFileToR2(
  file: File,
  folder: UploadFolder = "portfolio",
): Promise<UploadResult> {
  const presignRes = await fetch("/api/uploads/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
      folder,
    }),
  });

  if (!presignRes.ok) {
    const err = await presignRes.json().catch(() => ({}));
    throw new Error(err.error ?? "Failed to get presigned upload URL");
  }

  const { uploadUrl, key, publicUrl, headers }: PresignResponse =
    await presignRes.json();

  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers,
    body: file,
  });

  if (!uploadRes.ok) {
    throw new Error(`R2 upload failed with status ${uploadRes.status}`);
  }

  return { key, publicUrl };
}
