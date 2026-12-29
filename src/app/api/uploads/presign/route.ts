// import { randomUUID } from "node:crypto";
// import { NextResponse } from "next/server";
// import { PutObjectCommand } from "@aws-sdk/client-s3";
// import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
// import { z } from "zod";
// import { R2_BUCKET, R2_PUBLIC_BASE_URL, r2Client } from "@/lib/r2";

// const ALLOWED_TYPES = new Map<string, string>([
//   ["image/jpeg", "jpg"],
//   ["image/png", "png"],
//   ["image/webp", "webp"],
//   ["image/avif", "avif"],
// ]);

// const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

// const presignSchema = z.object({
//   fileName: z.string().min(1).max(200),
//   contentType: z.string().min(1),
//   fileSize: z.number().int().positive().max(MAX_FILE_BYTES),
//   folder: z
//     .enum(["portfolio", "blog", "avatars"])
//     .optional()
//     .default("portfolio"),
// });

// export async function POST(request: Request) {
//   // Replace with your real session/auth check (Auth.js / Clerk / etc.)
//   // before deploying this route to production.
//   const body = await request.json().catch(() => null);
//   const parsed = presignSchema.safeParse(body);

//   if (!parsed.success) {
//     return NextResponse.json(
//       { error: "Invalid upload request", details: parsed.error.flatten() },
//       { status: 400 },
//     );
//   }

//   const { contentType, fileSize, folder } = parsed.data;
//   const ext = ALLOWED_TYPES.get(contentType);

//   if (!ext) {
//     return NextResponse.json(
//       { error: "Unsupported file type. Use JPEG, PNG, WebP, or AVIF." },
//       { status: 415 },
//     );
//   }

//   const now = new Date();
//   const year = now.getUTCFullYear();
//   const month = String(now.getUTCMonth() + 1).padStart(2, "0");
//   const key = `${folder}/${year}/${month}/${randomUUID()}.${ext}`;

//   const command = new PutObjectCommand({
//     Bucket: R2_BUCKET,
//     Key: key,
//     ContentType: contentType,
//     ContentLength: fileSize,
//   });

//   const uploadUrl = await getSignedUrl(r2Client, command, {
//     expiresIn: 120,
//     signableHeaders: new Set(["content-type", "content-length"]),
//   });

//   return NextResponse.json({
//     uploadUrl,
//     key,
//     publicUrl: `${R2_PUBLIC_BASE_URL}/${key}`,
//     headers: {
//       "Content-Type": contentType,
//     },
//   });
// }
