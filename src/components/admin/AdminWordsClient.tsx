// "use client";

// import Link from "next/link";
// import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
// import {
//   ArrowUpRight,
//   Eye,
//   FilePlus2,
//   FileText,
//   MoreHorizontal,
//   Pencil,
//   Search,
//   Trash2,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import EssayComposerDialog from "@/components/admin/EssayComposerDialog";
// import EssayPreviewDialog from "@/components/admin/EssayPreviewDialog";
// import {
//   getDraftSnapshot,
//   getServerDraftSnapshot,
//   hasMeaningfulDraft,
//   subscribeDraft,
// } from "@/lib/essay-draft-store";
// import {
//   useAdminWordsQuery,
//   useDeleteWordMutation,
//   useUpdateWordMutation,
//   type WordPublishStatus,
//   type WordRecord,
// } from "@/hooks/use-words";

// export interface WordItem {
//   id: string;
//   title: string;
//   slug: string;
//   excerpt: string | null;
//   status: string;
//   authorName: string;
//   updatedAt: string;
// }

// interface AdminWordsClientProps {
//   initialPosts?: WordItem[];
//   currentUserRole?: string;
// }

// const STATUS_TABS = [
//   "ALL",
//   "PUBLISHED",
//   "DRAFT",
//   // "FACT_CHECKED",
//   "ARCHIVED",
// ] as const;
// type StatusTab = (typeof STATUS_TABS)[number];

// function formatDate(iso: string) {
//   return new Intl.DateTimeFormat("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   }).format(new Date(iso));
// }

// function mapRecordToWordItem(record: WordRecord): WordItem {
//   return {
//     id: record.id,
//     title: record.title,
//     slug: record.slug,
//     excerpt: record.excerpt ?? null,
//     status: String(record.status),
//     authorName: record.authorName || "Editorial Desk",
//     updatedAt: record.updatedAt,
//   };
// }

// export default function AdminWordsClient({
//   initialPosts = [],
//   currentUserRole = "EDITOR",
// }: AdminWordsClientProps) {
//   const canPublishOrDelete = String(currentUserRole).toUpperCase() === "ADMIN";

//   const [query, setQuery] = useState("");
//   const [tab, setTab] = useState<StatusTab>("ALL");
//   const [createOpen, setCreateOpen] = useState(false);
//   const [previewId, setPreviewId] = useState<string | null>(null);
//   const [editId, setEditId] = useState<string | null>(null);
//   const [openMenuId, setOpenMenuId] = useState<string | null>(null);

//   const draft = useSyncExternalStore(
//     subscribeDraft,
//     getDraftSnapshot,
//     getServerDraftSnapshot,
//   );
//   const hasSavedDraft = hasMeaningfulDraft(draft);

//   useEffect(() => {
//     if (!openMenuId) return;
//     const close = () => setOpenMenuId(null);
//     const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
//     document.addEventListener("click", close);
//     document.addEventListener("keydown", onKey);
//     return () => {
//       document.removeEventListener("click", close);
//       document.removeEventListener("keydown", onKey);
//     };
//   }, [openMenuId]);

//   const initialSeed = useMemo<WordRecord[]>(
//     () =>
//       initialPosts.map((post) => ({
//         id: post.id,
//         slug: post.slug,
//         title: post.title,
//         subtitle: null,
//         excerpt: post.excerpt ?? "",
//         pullQuote: null,
//         category: null,
//         tags: [],
//         readingTimeMin: 4,
//         viewCount: 0,
//         authorName: post.authorName,
//         outletName: null,
//         canonicalUrl: null,
//         citationApa: null,
//         citationChicago: null,
//         status: (post.status as WordPublishStatus) || "DRAFT",
//         publishedAt: null,
//         scheduledFor: null,
//         createdAt: post.updatedAt,
//         updatedAt: post.updatedAt,
//         cover: null,
//       })),
//     [initialPosts],
//   );

//   const { data: records = initialSeed, isFetching } = useAdminWordsQuery(
//     { status: "ALL" },
//     initialPosts.length > 0 ? { initialData: initialSeed } : undefined,
//   );
//   const posts = useMemo(() => records.map(mapRecordToWordItem), [records]);

//   const updateWord = useUpdateWordMutation();
//   const deleteWord = useDeleteWordMutation();
//   const isMutating = updateWord.isPending || deleteWord.isPending;

//   const counts = useMemo(
//     () => ({
//       ALL: posts.length,
//       PUBLISHED: posts.filter((p) => p.status === "PUBLISHED").length,
//       DRAFT: posts.filter((p) => p.status === "DRAFT").length,
//       FACT_CHECKED: posts.filter((p) => p.status === "FACT_CHECKED").length,
//       ARCHIVED: posts.filter((p) => p.status === "ARCHIVED").length,
//     }),
//     [posts],
//   );

//   const filteredPosts = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     return posts.filter((post) => {
//       const matchesTab = tab === "ALL" || post.status === tab;
//       const matchesQuery =
//         !q ||
//         post.title.toLowerCase().includes(q) ||
//         post.slug.toLowerCase().includes(q) ||
//         post.authorName.toLowerCase().includes(q);
//       return matchesTab && matchesQuery;
//     });
//   }, [posts, query, tab]);

//   return (
//     <div className="space-y-8">
//       <section className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
//         <div className="space-y-2">
//           <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
//             Editorial Desk · Publications
//           </p>
//           <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
//             Words & <span className="italic">Essays</span>
//           </h2>
//         </div>

//         <div className="flex items-center gap-3">
//           {isFetching && (
//             <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
//               Syncing…
//             </span>
//           )}
//           {hasSavedDraft && (
//             <span className="hidden rounded-full border border-accent/40 bg-paper-subtle/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent sm:inline-block">
//               Draft Saved Locally
//             </span>
//           )}
//           <Button
//             size="sm"
//             onClick={() => setCreateOpen(true)}
//             className="h-9 cursor-pointer rounded-full bg-gray-200 px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-black transition-colors duration-300 hover:bg-accent hover:text-paper"
//           >
//             <FilePlus2 className="mr-1.5 h-3.5 w-3.5" />
//             <span>{hasSavedDraft ? "Resume Essay" : "New Essay"}</span>
//           </Button>
//         </div>
//       </section>

//       <section className="flex flex-col justify-between gap-4 border-b border-rule pb-4 lg:flex-row lg:items-center">
//         <div
//           role="tablist"
//           aria-label="Filter essays by status"
//           className="flex flex-wrap gap-1"
//         >
//           {STATUS_TABS.map((status) => {
//             const active = tab === status;
//             return (
//               <button
//                 key={status}
//                 type="button"
//                 role="tab"
//                 aria-selected={active}
//                 onClick={() => setTab(status)}
//                 className={`cursor-pointer border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
//                   active
//                     ? "border-ink bg-ink text-ink"
//                     : "border-transparent bg-transparent text-ink-muted hover:border-rule hover:bg-paper-subtle/60 hover:text-ink"
//                 }`}
//               >
//                 {status.replace("_", " ")} ({counts[status]})
//               </button>
//             );
//           })}
//         </div>

//         <div className="relative w-full lg:w-72">
//           <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
//           <input
//             type="search"
//             value={query}
//             onChange={(e) => setQuery(e.target.value)}
//             placeholder="Search title, slug, or author..."
//             className="h-9 w-full border border-rule bg-paper pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
//           />
//         </div>
//       </section>

//       <section className="border border-rule bg-paper">
//         {filteredPosts.length === 0 ? (
//           <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
//             <FileText className="mb-3 h-6 w-6 text-ink-muted/60" />
//             <p className="font-serif text-xl text-ink">No matching essays</p>
//             <p className="mt-1 max-w-xs text-xs text-ink-muted">
//               {posts.length === 0
//                 ? "Create your first draft to begin building the archive."
//                 : "Adjust your search query or status filter to see more entries."}
//             </p>
//           </div>
//         ) : (
//           <div className="max-h-[calc(100vh-20rem)] min-h-96 overflow-auto">
//             <table className="w-full min-w-170 border-collapse text-left">
//               <thead className="sticky top-0 z-10 bg-paper">
//                 <tr className="border-b border-rule bg-paper-subtle/90 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted backdrop-blur-xs">
//                   <th className="px-6 py-3.5 font-medium">Entry</th>
//                   <th className="px-4 py-3.5 font-medium">Status</th>
//                   <th className="px-4 py-3.5 font-medium">Author</th>
//                   <th className="px-4 py-3.5 font-medium">Updated</th>
//                   <th className="px-6 py-3.5 text-right font-medium">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-rule">
//                 {filteredPosts.map((post) => (
//                   <tr
//                     key={post.id}
//                     className="group align-middle transition-colors hover:bg-paper-subtle/40"
//                   >
//                     <td className="px-6 py-4">
//                       <button
//                         type="button"
//                         onClick={() => setPreviewId(post.id)}
//                         className="cursor-pointer text-left"
//                       >
//                         <p className="font-serif text-base leading-snug text-ink-muted group-hover:text-ink">
//                           {post.title}
//                         </p>
//                         <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
//                           /words/{post.slug}
//                         </p>
//                       </button>
//                     </td>
//                     <td className="whitespace-nowrap px-4 py-4">
//                       <span
//                         className={`inline-block border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
//                           post.status === "PUBLISHED"
//                             ? "border-ink/20 bg-ink text-ink"
//                             : post.status === "FACT_CHECKED"
//                               ? "border-accent/40 bg-paper text-ink-mmuted"
//                               : "border-rule bg-paper-subtle text-ink-muted"
//                         }`}
//                       >
//                         {post.status.replace("_", " ")}
//                       </span>
//                     </td>
//                     <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-muted">
//                       {post.authorName}
//                     </td>
//                     <td className="whitespace-nowrap px-4 py-4 font-mono text-[11px] text-ink-muted">
//                       {formatDate(post.updatedAt)}
//                     </td>
//                     <td className="relative whitespace-nowrap px-6 py-4 text-right">
//                       <div className="inline-flex items-center gap-1.5">
//                         <button
//                           type="button"
//                           onClick={() => setPreviewId(post.id)}
//                           className="cursor-pointer p-1.5 text-ink-muted transition-colors hover:text-ink"
//                           aria-label={`Preview ${post.title}`}
//                         >
//                           <Eye className="h-3.5 w-3.5" />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => setEditId(post.id)}
//                           className="cursor-pointer p-1.5 text-ink-muted transition-colors hover:text-ink"
//                           aria-label={`Edit ${post.title}`}
//                         >
//                           <Pencil className="h-3.5 w-3.5" />
//                         </button>
//                         {post.status === "PUBLISHED" && (
//                           <Link
//                             href={`/words/${post.slug}`}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             className="p-1.5 text-ink-muted transition-colors hover:text-ink"
//                             title="View live essay"
//                           >
//                             <ArrowUpRight className="h-3.5 w-3.5" />
//                           </Link>
//                         )}
//                         <button
//                           type="button"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             setOpenMenuId(
//                               openMenuId === post.id ? null : post.id,
//                             );
//                           }}
//                           className="cursor-pointer p-1.5 text-ink-muted transition-colors hover:text-ink"
//                           aria-label="Essay actions"
//                         >
//                           <MoreHorizontal className="h-4 w-4" />
//                         </button>
//                       </div>

//                       {openMenuId === post.id && (
//                         <div
//                           onClick={(e) => e.stopPropagation()}
//                           className="absolute right-6 top-12 z-20 w-44 border border-rule bg-paper py-1 text-left shadow-sm"
//                         >
//                           <button
//                             type="button"
//                             onClick={() => {
//                               setOpenMenuId(null);
//                               setPreviewId(post.id);
//                             }}
//                             className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-xs text-ink hover:bg-paper-subtle"
//                           >
//                             <Eye className="h-3.5 w-3.5" />
//                             Preview Draft
//                           </button>
//                           <button
//                             type="button"
//                             onClick={() => {
//                               setOpenMenuId(null);
//                               setEditId(post.id);
//                             }}
//                             className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-xs text-ink hover:bg-paper-subtle"
//                           >
//                             <Pencil className="h-3.5 w-3.5" />
//                             Edit Essay
//                           </button>
//                           {canPublishOrDelete && (
//                             <>
//                               <button
//                                 type="button"
//                                 disabled={isMutating}
//                                 onClick={() => {
//                                   setOpenMenuId(null);
//                                   updateWord.mutate({
//                                     id: post.id,
//                                     status:
//                                       post.status === "PUBLISHED"
//                                         ? "DRAFT"
//                                         : "PUBLISHED",
//                                   });
//                                 }}
//                                 className="block w-full cursor-pointer px-4 py-2 text-xs text-ink hover:bg-paper-subtle disabled:opacity-50"
//                               >
//                                 {post.status === "PUBLISHED"
//                                   ? "Move to Draft"
//                                   : "Publish Essay"}
//                               </button>
//                               <button
//                                 type="button"
//                                 disabled={isMutating}
//                                 onClick={() => {
//                                   setOpenMenuId(null);
//                                   deleteWord.mutate(post.id);
//                                 }}
//                                 className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-xs text-red-700 hover:bg-paper-subtle disabled:opacity-50"
//                               >
//                                 <Trash2 className="h-3.5 w-3.5" />
//                                 Delete
//                               </button>
//                             </>
//                           )}
//                         </div>
//                       )}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>

//       <EssayComposerDialog
//         mode="create"
//         open={createOpen}
//         onOpenChange={setCreateOpen}
//         canPublishOrDelete={canPublishOrDelete}
//       />

//       <EssayComposerDialog
//         mode="edit"
//         open={Boolean(editId)}
//         onOpenChange={(open) => !open && setEditId(null)}
//         essayId={editId}
//         canPublishOrDelete={canPublishOrDelete}
//       />

//       <EssayPreviewDialog
//         essayId={previewId}
//         onClose={() => setPreviewId(null)}
//         onEdit={(id) => setEditId(id)}
//         canPublishOrDelete={canPublishOrDelete}
//       />
//     </div>
//   );
// }

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Archive,
  ArrowUpRight,
  Eye,
  FilePlus2,
  FileText,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import EssayComposerDialog from "@/components/admin/EssayComposerDialog";
import EssayPreviewDialog from "@/components/admin/EssayPreviewDialog";
import {
  getDraftSnapshot,
  getServerDraftSnapshot,
  hasMeaningfulDraft,
  subscribeDraft,
} from "@/lib/essay-draft-store";
import {
  useAdminWordsQuery,
  useDeleteWordMutation,
  useUpdateWordMutation,
  type WordPublishStatus,
  type WordRecord,
} from "@/hooks/use-words";

export interface WordItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  status: string;
  authorName: string;
  updatedAt: string;
}

interface AdminWordsClientProps {
  initialPosts?: WordItem[];
  currentUserRole?: string;
}

const STATUS_TABS = ["ALL", "PUBLISHED", "DRAFT", "ARCHIVED"] as const;
type StatusTab = (typeof STATUS_TABS)[number];

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function mapRecordToWordItem(record: WordRecord): WordItem {
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    excerpt: record.excerpt ?? null,
    status: String(record.status),
    authorName: record.authorName || "Editorial Desk",
    updatedAt: record.updatedAt,
  };
}

export default function AdminWordsClient({
  initialPosts = [],
  currentUserRole = "EDITOR",
}: AdminWordsClientProps) {
  const canPublishOrDelete = String(currentUserRole).toUpperCase() === "ADMIN";

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<StatusTab>("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const draft = useSyncExternalStore(
    subscribeDraft,
    getDraftSnapshot,
    getServerDraftSnapshot,
  );
  const hasSavedDraft = hasMeaningfulDraft(draft);

  useEffect(() => {
    if (!openMenuId) return;
    const close = () => setOpenMenuId(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenuId]);

  const initialSeed = useMemo<WordRecord[]>(
    () =>
      initialPosts.map((post) => ({
        id: post.id,
        slug: post.slug,
        title: post.title,
        subtitle: null,
        excerpt: post.excerpt ?? "",
        pullQuote: null,
        category: null,
        tags: [],
        readingTimeMin: 4,
        viewCount: 0,
        authorName: post.authorName,
        outletName: null,
        canonicalUrl: null,
        citationApa: null,
        citationChicago: null,
        status: (post.status as WordPublishStatus) || "DRAFT",
        publishedAt: null,
        scheduledFor: null,
        createdAt: post.updatedAt,
        updatedAt: post.updatedAt,
        cover: null,
      })),
    [initialPosts],
  );

  const { data: records = initialSeed, isFetching } = useAdminWordsQuery(
    { status: "ALL" },
    initialPosts.length > 0 ? { initialData: initialSeed } : undefined,
  );
  const posts = useMemo(() => records.map(mapRecordToWordItem), [records]);

  const updateWord = useUpdateWordMutation();
  const deleteWord = useDeleteWordMutation();
  const isMutating = updateWord.isPending || deleteWord.isPending;

  const counts = useMemo(
    () => ({
      ALL: posts.length,
      PUBLISHED: posts.filter((p) => p.status === "PUBLISHED").length,
      DRAFT: posts.filter((p) => p.status === "DRAFT").length,
      FACT_CHECKED: posts.filter((p) => p.status === "FACT_CHECKED").length,
      ARCHIVED: posts.filter((p) => p.status === "ARCHIVED").length,
    }),
    [posts],
  );

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTab = tab === "ALL" || post.status === tab;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [posts, query, tab]);

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            Editorial Desk · Publications
          </p>
          <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Words & <span className="italic">Essays</span>
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {isFetching && (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              Syncing…
            </span>
          )}
          {hasSavedDraft && (
            <span className="hidden rounded-full border border-accent/40 bg-paper-subtle/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent sm:inline-block">
              Draft Saved Locally
            </span>
          )}
          <Button
            size="sm"
            onClick={() => setCreateOpen(true)}
            className="h-9 cursor-pointer rounded-full bg-paper-subtle px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink border border-rule transition-colors duration-300 hover:bg-accent hover:text-paper"
          >
            <FilePlus2 className="mr-1.5 h-3.5 w-3.5" />
            <span>{hasSavedDraft ? "Resume Essay" : "New Essay"}</span>
          </Button>
        </div>
      </section>

      <section className="flex flex-col justify-between gap-4 border-b border-rule pb-4 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="Filter essays by status"
          className="flex flex-wrap gap-1"
        >
          {STATUS_TABS.map((status) => {
            const active = tab === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(status)}
                className={`cursor-pointer border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-transparent bg-transparent text-ink-muted hover:border-rule hover:bg-paper-subtle/60 hover:text-ink"
                }`}
              >
                {status.replace("_", " ")} ({counts[status]})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, slug, or author..."
            className="h-9 w-full border border-rule bg-paper pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
          />
        </div>
      </section>

      <section className="border border-rule bg-paper">
        {filteredPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <FileText className="mb-3 h-6 w-6 text-ink-muted/60" />
            <p className="font-serif text-xl text-ink">No matching essays</p>
            <p className="mt-1 max-w-xs text-xs text-ink-muted">
              {posts.length === 0
                ? "Create your first draft to begin building the archive."
                : "Adjust your search query or status filter to see more entries."}
            </p>
          </div>
        ) : (
          <div className="max-h-[calc(100vh-20rem)] min-h-96 overflow-auto">
            <table className="w-full min-w-170 border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-paper">
                <tr className="border-b border-rule bg-paper-subtle/90 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted backdrop-blur-xs">
                  <th className="px-6 py-3.5 font-medium">Entry</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 font-medium">Author</th>
                  <th className="px-4 py-3.5 font-medium">Updated</th>
                  <th className="px-6 py-3.5 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {filteredPosts.map((post) => {
                  const isPublished = post.status === "PUBLISHED";
                  const isArchived = post.status === "ARCHIVED";
                  const canEdit = !isPublished;

                  return (
                    <tr
                      key={post.id}
                      className="group align-middle transition-colors hover:bg-paper-subtle/40"
                    >
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => setPreviewId(post.id)}
                          className="cursor-pointer text-left"
                        >
                          <p className="font-serif text-base leading-snug text-ink group-hover:text-accent">
                            {post.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                            /words/{post.slug}
                          </p>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <span
                          className={`inline-block border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                            isPublished
                              ? "border-accent bg-accent text-paper"
                              : post.status === "FACT_CHECKED"
                                ? "border-accent/40 bg-paper text-accent"
                                : "border-rule bg-paper-subtle text-ink-muted"
                          }`}
                        >
                          {post.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-muted">
                        {post.authorName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-[11px] text-ink-muted">
                        {formatDate(post.updatedAt)}
                      </td>
                      <td className="relative whitespace-nowrap px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewId(post.id)}
                            className="cursor-pointer p-1.5 text-ink-muted transition-colors hover:text-ink"
                            aria-label={`Preview ${post.title}`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => setEditId(post.id)}
                              className="cursor-pointer p-1.5 text-ink-muted transition-colors hover:text-ink"
                              aria-label={`Edit ${post.title}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {isPublished && (
                            <Link
                              href={`/words/${post.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-ink-muted transition-colors hover:text-ink"
                              title="View live essay"
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(
                                openMenuId === post.id ? null : post.id,
                              );
                            }}
                            className="cursor-pointer p-1.5 text-ink-muted transition-colors hover:text-ink"
                            aria-label="Essay actions"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </div>

                        {openMenuId === post.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-6 top-12 z-20 w-44 border border-rule bg-paper py-1 text-left shadow-sm"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setPreviewId(post.id);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-xs text-ink hover:bg-paper-subtle"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Preview
                            </button>

                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setEditId(post.id);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-xs text-ink hover:bg-paper-subtle"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit Essay
                              </button>
                            )}

                            {canPublishOrDelete && !isPublished && (
                              <button
                                type="button"
                                disabled={isMutating}
                                onClick={() => {
                                  setOpenMenuId(null);
                                  updateWord.mutate({
                                    id: post.id,
                                    status: "PUBLISHED",
                                  });
                                }}
                                className="block w-full cursor-pointer px-4 py-2 text-xs text-ink hover:bg-paper-subtle disabled:opacity-50"
                              >
                                Publish Essay
                              </button>
                            )}

                            {canPublishOrDelete &&
                              isPublished &&
                              !isArchived && (
                                <button
                                  type="button"
                                  disabled={isMutating}
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    updateWord.mutate({
                                      id: post.id,
                                      status: "ARCHIVED",
                                    });
                                  }}
                                  className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-xs text-ink hover:bg-paper-subtle disabled:opacity-50"
                                >
                                  <Archive className="h-3.5 w-3.5" />
                                  Archive
                                </button>
                              )}

                            {canPublishOrDelete && (
                              <button
                                type="button"
                                disabled={isMutating}
                                onClick={() => {
                                  setOpenMenuId(null);
                                  deleteWord.mutate(post.id);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-xs text-red-700 hover:bg-paper-subtle disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <EssayComposerDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        canPublishOrDelete={canPublishOrDelete}
      />

      <EssayComposerDialog
        mode="edit"
        open={Boolean(editId)}
        onOpenChange={(open) => !open && setEditId(null)}
        essayId={editId}
        canPublishOrDelete={canPublishOrDelete}
      />

      <EssayPreviewDialog
        essayId={previewId}
        onClose={() => setPreviewId(null)}
        onEdit={(id) => setEditId(id)}
        canPublishOrDelete={canPublishOrDelete}
      />
    </div>
  );
}
