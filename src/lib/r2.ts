// import "server-only";
// import { S3Client } from "@aws-sdk/client-s3";

// function getRequiredEnv(name: string): string {
//   const value = process.env[name];
//   if (!value) {
//     throw new Error(`Missing required environment variable: ${name}`);
//   }
//   return value;
// }

// const accountId = getRequiredEnv("R2_ACCOUNT_ID");
// const jurisdiction = process.env.R2_JURISDICTION?.trim();

// export const R2_BUCKET = getRequiredEnv("R2_BUCKET");
// export const R2_PUBLIC_BASE_URL = getRequiredEnv("R2_PUBLIC_BASE_URL").replace(
//   /\/+$/,
//   "",
// );

// export const r2Client = new S3Client({
//   region: "auto",
//   endpoint: jurisdiction
//     ? `https://${accountId}.${jurisdiction}.r2.cloudflarestorage.com`
//     : `https://${accountId}.r2.cloudflarestorage.com`,
//   credentials: {
//     accessKeyId: getRequiredEnv("R2_ACCESS_KEY_ID"),
//     secretAccessKey: getRequiredEnv("R2_SECRET_ACCESS_KEY"),
//   },
//   requestChecksumCalculation: "WHEN_REQUIRED",
//   responseChecksumValidation: "WHEN_REQUIRED",
// });
