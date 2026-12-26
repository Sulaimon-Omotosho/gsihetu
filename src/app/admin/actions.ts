"use server";

import { requireAdmin } from "@/lib/auth";

export async function publishArchiveEntry(formData: FormData) {
  const admin = await requireAdmin();
  // Perform mutation scoped to `admin.userId`
}
