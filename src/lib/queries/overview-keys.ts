// src/lib/queries/overview-keys.ts (server-safe keys)
export const overviewKeys = {
  all: ["admin", "overview"] as const,
  detail: ["admin", "overview", "detail"] as const,
};
