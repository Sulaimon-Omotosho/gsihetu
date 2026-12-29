// "use client";

// import { useState, type ChangeEvent } from "react";
// import { uploadFileToR2 } from "@/lib/upload-to-r2";

// interface PortfolioImageUploaderProps {
//   onUploaded?: (result: { key: string; publicUrl: string }) => void;
// }

// export function PortfolioImageUploader({
//   onUploaded,
// }: PortfolioImageUploaderProps) {
//   const [uploading, setUploading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

//   async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
//     const file = event.target.files?.[0];
//     if (!file) return;

//     setUploading(true);
//     setError(null);

//     try {
//       const result = await uploadFileToR2(file, "portfolio");
//       setUploadedUrl(result.publicUrl);
//       onUploaded?.(result);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Upload failed");
//     } finally {
//       setUploading(false);
//       event.target.value = "";
//     }
//   }

//   return (
//     <div className="space-y-3">
//       <label className="block text-sm font-medium">
//         Upload portfolio image
//         <input
//           type="file"
//           accept="image/jpeg,image/png,image/webp,image/avif"
//           disabled={uploading}
//           onChange={handleFileChange}
//           className="mt-1 block text-sm"
//         />
//       </label>

//       {uploading && <p className="text-sm text-neutral-500">Uploading...</p>}
//       {error && <p className="text-sm text-red-600">{error}</p>}
//       {uploadedUrl && (
//         <p className="break-all text-sm text-emerald-700">
//           Uploaded: {uploadedUrl}
//         </p>
//       )}
//     </div>
//   );
// }
