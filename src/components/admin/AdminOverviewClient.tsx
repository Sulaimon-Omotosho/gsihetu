"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Newspaper,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import { quickCreateSchema, type QuickCreateInput } from "@/lib/admin-schemas";

export interface OverviewCounts {
  posts: number;
  books: number;
  press: number;
  draftPosts: number;
  factCheckedPosts: number;
  brokenPress: number;
}

interface AdminOverviewClientProps {
  initialCounts: OverviewCounts;
  userRole: string;
  userName?: string | null;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function AdminOverviewClient({
  initialCounts,
  userRole,
  userName,
}: AdminOverviewClientProps) {
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [kind, setKind] = useState<QuickCreateInput["kind"]>("post");
  const [toast, setToast] = useState<string | null>(null);

  const { data, isFetching, refetch } = useQuery<OverviewCounts>({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to refresh overview counts");
      const json = (await res.json()) as { counts: OverviewCounts };
      return json.counts;
    },
    initialData: initialCounts,
    staleTime: 30_000,
  });

  const form = useForm<QuickCreateInput>({
    resolver: zodResolver(quickCreateSchema),
    defaultValues: {
      kind: "post",
      title: "",
      slug: "",
      excerpt: "",
      category: "",
      sourceRef: "",
    },
  });

  const switchKind = (nextKind: QuickCreateInput["kind"]) => {
    setKind(nextKind);
    form.clearErrors();
    if (nextKind === "post") {
      form.reset({
        kind: "post",
        title: "",
        slug: "",
        excerpt: "",
        category: "",
        sourceRef: "",
      });
    } else if (nextKind === "book") {
      form.reset({
        kind: "book",
        title: "",
        slug: "",
        synopsis: "",
        publisher: "",
        sourceRef: "",
      });
    } else {
      form.reset({
        kind: "press",
        title: "",
        slug: "",
        outlet: "",
        url: "",
        type: "ARTICLE",
        sourceRef: "",
      });
    }
  };

  const mutation = useMutation({
    mutationFn: async (payload: QuickCreateInput) => {
      const res = await fetch("/api/admin/quick-create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Could not create draft");
      }
      return json;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
      setDrawerOpen(false);
      switchKind(kind);
      setToast("Draft saved and logged to AuditLog.");
      setTimeout(() => setToast(null), 4000);
    },
  });

  const counts = data ?? initialCounts;

  const cards = [
    {
      label: "Blog Posts",
      href: "/admin/words",
      newHref: "/admin/words/new",
      count: counts.posts,
      meta: `${counts.draftPosts} drafts · ${counts.factCheckedPosts} verified`,
      icon: FileText,
    },
    {
      label: "Books",
      href: "/admin/books",
      newHref: "/admin/books/new",
      count: counts.books,
      meta: "Volumes & chapters",
      icon: BookOpen,
    },
    {
      label: "Press & Media",
      href: "/admin/press",
      newHref: "/admin/press/new",
      count: counts.press,
      meta:
        counts.brokenPress > 0
          ? `${counts.brokenPress} broken link alert`
          : "All links healthy",
      icon: Newspaper,
      alert: counts.brokenPress > 0,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
            Editorial Desk · {userRole}
          </p>
          <h1 className="font-serif text-4xl tracking-tight text-ink sm:text-5xl">
            Archive Overview
          </h1>
          <p className="text-sm text-ink-muted">
            Welcome back{userName ? `, ${userName}` : ""}. All quick uploads
            enter as <span className="font-mono text-ink">DRAFT</span> with an
            audit snapshot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex cursor-pointer items-center gap-2 border border-rule bg-paper px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Sync
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-none border border-ink bg-ink px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-paper transition-[border-radius,background-color] duration-300 ease-out hover:rounded-[28px] hover:border-accent hover:bg-accent"
          >
            <Plus className="h-3.5 w-3.5" />
            Quick Upload
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="border border-accent/40 bg-accent/5 px-4 py-3 font-mono text-xs text-ink"
        >
          {toast}
        </div>
      )}

      {/* KPI Grid */}
      <section className="grid gap-6 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="group flex flex-col justify-between border-t-2 border-ink bg-paper-subtle/50 p-6 transition-colors hover:bg-paper-subtle"
            >
              <div>
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-ink-muted">
                  <span>{card.label}</span>
                  <Icon className="h-4 w-4 text-accent" />
                </div>
                <p className="mt-5 font-serif text-5xl tracking-tight text-ink">
                  {card.count}
                </p>
                <p
                  className={`mt-2 font-mono text-xs ${
                    card.alert ? "text-accent" : "text-ink-muted"
                  }`}
                >
                  {card.meta}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-rule pt-4 text-xs uppercase tracking-[0.16em]">
                <Link
                  href={card.href}
                  className="inline-flex items-center gap-1 text-ink hover:text-accent"
                >
                  Manage
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={card.newHref}
                  className="text-ink-muted hover:text-ink"
                >
                  + New
                </Link>
              </div>
            </div>
          );
        })}
      </section>

      {/* Quick Upload Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-rule bg-paper p-8 text-ink">
            <div>
              <div className="flex items-center justify-between border-b border-rule pb-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                    Draft Intake
                  </p>
                  <h2 className="mt-1 font-serif text-2xl">Quick Upload</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close quick upload"
                  className="cursor-pointer border border-rule p-2 text-ink-muted hover:border-ink hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Type Switcher */}
              <div className="mt-6 grid grid-cols-3 border border-rule">
                {(["post", "book", "press"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => switchKind(tab)}
                    className={`cursor-pointer py-2.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors ${
                      kind === tab
                        ? "bg-ink text-paper"
                        : "bg-transparent text-ink-muted hover:text-ink"
                    }`}
                  >
                    {tab === "post" ? "Blog Post" : tab}
                  </button>
                ))}
              </div>

              <form
                id="quick-upload-form"
                onSubmit={form.handleSubmit((values) =>
                  mutation.mutate(values),
                )}
                className="mt-6 space-y-5"
              >
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                    Title
                  </label>
                  <input
                    {...form.register("title")}
                    onChange={(e) => {
                      form.setValue("title", e.target.value);
                      if (!form.formState.dirtyFields.slug) {
                        form.setValue("slug", slugify(e.target.value));
                      }
                    }}
                    className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 text-sm outline-none focus:border-ink"
                    placeholder="Enter title..."
                  />
                  {form.formState.errors.title && (
                    <p className="mt-1 text-xs text-accent">
                      {form.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                    Slug
                  </label>
                  <input
                    {...form.register("slug")}
                    className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 font-mono text-xs outline-none focus:border-ink"
                    placeholder="slug-format"
                  />
                  {form.formState.errors.slug && (
                    <p className="mt-1 text-xs text-accent">
                      {form.formState.errors.slug.message}
                    </p>
                  )}
                </div>

                {kind === "post" && (
                  <>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                        Excerpt
                      </label>
                      <textarea
                        {...form.register("excerpt")}
                        rows={3}
                        className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 text-sm outline-none focus:border-ink"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                        Category
                      </label>
                      <input
                        {...form.register("category")}
                        className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 text-sm outline-none focus:border-ink"
                        placeholder="Climate Policy, Energy..."
                      />
                    </div>
                  </>
                )}

                {kind === "book" && (
                  <>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                        Synopsis
                      </label>
                      <textarea
                        {...form.register("synopsis")}
                        rows={3}
                        className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 text-sm outline-none focus:border-ink"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                        Publisher
                      </label>
                      <input
                        {...form.register("publisher")}
                        className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 text-sm outline-none focus:border-ink"
                      />
                    </div>
                  </>
                )}

                {kind === "press" && (
                  <>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                        Outlet
                      </label>
                      <input
                        {...form.register("outlet")}
                        className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 text-sm outline-none focus:border-ink"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                        Source URL
                      </label>
                      <input
                        {...form.register("url")}
                        className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 font-mono text-xs outline-none focus:border-ink"
                        placeholder="https://..."
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                    Source Reference (Optional)
                  </label>
                  <input
                    {...form.register("sourceRef")}
                    className="mt-1.5 w-full border border-rule bg-paper-subtle/40 px-3.5 py-2.5 font-mono text-xs outline-none focus:border-ink"
                    placeholder="Archive folder or DOI"
                  />
                </div>

                {mutation.isError && (
                  <p className="border border-accent/40 bg-accent/5 px-3.5 py-2.5 text-xs text-ink">
                    {mutation.error.message}
                  </p>
                )}
              </form>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3 border-t border-rule pt-5">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer border border-rule px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="quick-upload-form"
                disabled={mutation.isPending}
                className="cursor-pointer bg-ink px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-paper hover:bg-accent disabled:opacity-50"
              >
                {mutation.isPending ? "Saving…" : "Save Draft"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
