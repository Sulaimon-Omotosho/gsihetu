// "use client";

// import Link from "next/link";
// import {
//   ArrowRight,
//   ArrowUpRight,
//   BookOpen,
//   Clock,
//   FilePlus2,
//   FileText,
//   Image as ImageIcon,
//   Newspaper,
//   ShieldCheck,
//   Users,
// } from "lucide-react";
// import type { Role } from "../../../generated/prisma/client";
// import { Button } from "@/components/ui/button";

// export interface OverviewStats {
//   publishedPosts: number;
//   draftPosts: number;
//   pendingApprovals: number;
//   booksCount: number;
//   pressCount: number;
//   activeUsers: number;
// }

// export interface RecentPostItem {
//   id: string;
//   title: string;
//   status: string;
//   updatedAt: string;
//   slug: string;
// }

// export interface RecentAuditItem {
//   id: string;
//   action: string;
//   entityType: string;
//   actorName: string;
//   createdAt: string;
// }

// interface AdminOverviewClientProps {
//   user: {
//     name?: string | null;
//     role: Role;
//   };
//   stats: OverviewStats;
//   recentPosts: RecentPostItem[];
//   recentAudit: RecentAuditItem[];
// }

// function formatDate(iso: string) {
//   return new Intl.DateTimeFormat("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   }).format(new Date(iso));
// }

// function formatTimeAgo(iso: string) {
//   const diffMs = Date.now() - new Date(iso).getTime();
//   const mins = Math.floor(diffMs / 60000);
//   if (mins < 1) return "Just now";
//   if (mins < 60) return `${mins}m ago`;
//   const hrs = Math.floor(mins / 60);
//   if (hrs < 24) return `${hrs}h ago`;
//   const days = Math.floor(hrs / 24);
//   return `${days}d ago`;
// }

// export default function AdminOverviewClient({
//   user,
//   stats,
//   recentPosts,
//   recentAudit,
// }: AdminOverviewClientProps) {
//   const firstName = user.name?.trim().split(/\s+/)[0] || "Editor";
//   const isAdmin = user.role === "ADMIN";
//   const canApprove = user.role === "APPROVER" || user.role === "ADMIN";

//   const metrics = [
//     {
//       label: "Published Essays",
//       value: stats.publishedPosts,
//       sub: `${stats.draftPosts} in draft`,
//       href: "/admin/words",
//       icon: FileText,
//     },
//     {
//       label: "Pending Review",
//       value: stats.pendingApprovals,
//       sub: canApprove ? "Awaiting approval" : "Submitted items",
//       href: "/admin/approvals",
//       icon: ShieldCheck,
//       highlight: stats.pendingApprovals > 0,
//     },
//     {
//       label: "Books Catalog",
//       value: stats.booksCount,
//       sub: "Published volumes",
//       href: "/admin/books",
//       icon: BookOpen,
//     },
//     {
//       label: "Press & Media",
//       value: stats.pressCount,
//       sub: `${stats.activeUsers} active desk ${stats.activeUsers === 1 ? "member" : "members"}`,
//       href: "/admin/press",
//       icon: Newspaper,
//     },
//   ];

//   const quickActions = [
//     {
//       label: "New Essay",
//       desc: "Draft a blog post or reflection",
//       href: "/admin/words",
//       icon: FilePlus2,
//       show: true,
//     },
//     {
//       label: "Add Book",
//       desc: "Update catalog & metadata",
//       href: "/admin/books",
//       icon: BookOpen,
//       show: true,
//     },
//     {
//       label: "Curate Press",
//       desc: "Link interviews & articles",
//       href: "/admin/press",
//       icon: Newspaper,
//       show: true,
//     },
//     {
//       label: "Media Library",
//       desc: "Upload archival photography",
//       href: "/admin/media",
//       icon: ImageIcon,
//       show: true,
//     },
//     {
//       label: "Approvals",
//       desc: "Review pending submissions",
//       href: "/admin/approvals",
//       icon: ShieldCheck,
//       show: canApprove,
//     },
//     {
//       label: "Manage Users",
//       desc: "Provision roles & access",
//       href: "/admin/users",
//       icon: Users,
//       show: isAdmin,
//     },
//   ].filter((a) => a.show);

//   return (
//     <div className="space-y-10">
//       {/* Masthead */}
//       <section className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
//         <div className="space-y-2">
//           <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
//             Editorial Control ·{" "}
//             {new Intl.DateTimeFormat("en-GB", { dateStyle: "full" }).format(
//               new Date(),
//             )}
//           </p>
//           <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
//             Good day, <span className="italic">{firstName}</span>
//           </h2>
//           <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
//             Manage publications, curate press archives, review editorial drafts,
//             and oversee access to the official Dr. Godswill Ihetu archive.
//           </p>
//         </div>

//         <div className="flex flex-wrap items-center gap-3">
//           <Button
//             variant="outline"
//             size="sm"
//             nativeButton={false}
//             render={<Link href="/" target="_blank" rel="noopener noreferrer" />}
//             className="h-9 rounded-none border-rule bg-paper px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink hover:border-ink hover:bg-paper-subtle"
//           >
//             <span>Open Live Site</span>
//             <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
//           </Button>
//           <Button
//             size="sm"
//             nativeButton={false}
//             render={<Link href="/admin/words" />}
//             className="h-9 rounded-none bg-gray-200 px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-black hover:bg-accent"
//           >
//             <FilePlus2 className="mr-1.5 h-3.5 w-3.5" />
//             <span>Write Essay</span>
//           </Button>
//         </div>
//       </section>

//       {/* Primary KPI Strip */}
//       <section
//         aria-label="Archive metrics"
//         className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
//       >
//         {metrics.map((metric) => {
//           const Icon = metric.icon;
//           return (
//             <Link
//               key={metric.label}
//               href={metric.href}
//               className="group flex flex-col justify-between border border-rule bg-paper-subtle/35 p-5 transition-colors hover:border-ink hover:bg-paper"
//             >
//               <div className="flex items-start justify-between">
//                 <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
//                   {metric.label}
//                 </span>
//                 <Icon
//                   className={`h-4 w-4 transition-colors ${
//                     metric.highlight
//                       ? "text-accent"
//                       : "text-ink-muted group-hover:text-ink"
//                   }`}
//                 />
//               </div>

//               <div className="mt-6 flex items-baseline justify-between gap-2">
//                 <span className="font-serif text-4xl font-normal tracking-tight text-ink">
//                   {metric.value}
//                 </span>
//                 <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted group-hover:text-gray-400">
//                   {metric.sub}
//                   <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
//                 </span>
//               </div>
//             </Link>
//           );
//         })}
//       </section>

//       {/* Two-column Content Desk */}
//       <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
//         {/* Left 2 Columns: Recent Essays & Workflow */}
//         <div className="border border-rule bg-paper lg:col-span-2">
//           <div className="flex items-center justify-between border-b border-rule px-6 py-4">
//             <div>
//               <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
//                 Editorial Pipeline
//               </p>
//               <h3 className="mt-0.5 font-serif text-xl text-ink">
//                 Recent Essays & Drafts
//               </h3>
//             </div>
//             <Link
//               href="/admin/words"
//               className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-accent"
//             >
//               View All
//               <ArrowRight className="h-3 w-3" />
//             </Link>
//           </div>

//           {recentPosts.length === 0 ? (
//             <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
//               <FileText className="mb-3 h-6 w-6 text-ink-muted/60" />
//               <p className="font-serif text-lg text-ink">No essays yet</p>
//               <p className="mt-1 max-w-xs text-xs text-ink-muted">
//                 Start drafting reflections, speeches, or archival notes for the
//                 public journal.
//               </p>
//               <Button
//                 variant="outline"
//                 size="sm"
//                 nativeButton={false}
//                 render={<Link href="/admin/words" />}
//                 className="mt-5 rounded-none border-rule font-mono text-[10px] uppercase tracking-[0.16em]"
//               >
//                 Create First Essay
//               </Button>
//             </div>
//           ) : (
//             <ul className="divide-y divide-rule">
//               {recentPosts.map((post) => (
//                 <li key={post.id}>
//                   <Link
//                     href={`/admin/words`}
//                     className="group flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-paper-subtle/50 sm:flex-row sm:items-center sm:justify-between"
//                   >
//                     <div className="min-w-0 space-y-1">
//                       <p className="truncate font-serif text-base text-ink group-hover:text-accent">
//                         {post.title}
//                       </p>
//                       <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
//                         Updated {formatDate(post.updatedAt)}
//                       </p>
//                     </div>

//                     <div className="flex shrink-0 items-center gap-3">
//                       <span
//                         className={`border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
//                           post.status === "PUBLISHED"
//                             ? "border-ink/20 bg-ink text-paper"
//                             : post.status === "PENDING" ||
//                                 post.status === "IN_REVIEW"
//                               ? "border-accent/40 bg-paper text-accent"
//                               : "border-rule bg-paper-subtle text-ink-muted"
//                         }`}
//                       >
//                         {post.status}
//                       </span>
//                       <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
//                     </div>
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>

//         {/* Right Column: Audit / Activity Feed */}
//         <div className="border border-rule bg-paper">
//           <div className="flex items-center justify-between border-b border-rule px-6 py-4">
//             <div>
//               <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
//                 Governance
//               </p>
//               <h3 className="mt-0.5 font-serif text-xl text-ink">
//                 Recent Activity
//               </h3>
//             </div>
//             {canApprove && (
//               <Link
//                 href="/admin/approvals"
//                 className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-accent"
//               >
//                 Audit
//               </Link>
//             )}
//           </div>

//           {recentAudit.length === 0 ? (
//             <div className="px-6 py-12 text-center">
//               <Clock className="mx-auto mb-2.5 h-5 w-5 text-ink-muted/60" />
//               <p className="text-xs text-ink-muted">
//                 Activity will appear here as entries are created, linked, or
//                 approved.
//               </p>
//             </div>
//           ) : (
//             <ul className="divide-y divide-rule">
//               {recentAudit.map((entry) => (
//                 <li key={entry.id} className="px-6 py-3.5">
//                   <p className="text-xs text-ink">
//                     <span className="font-medium">{entry.actorName}</span>{" "}
//                     <span className="text-ink-muted">
//                       {entry.action.replaceAll("_", " ").toLowerCase()}
//                     </span>{" "}
//                     <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
//                       {entry.entityType}
//                     </span>
//                   </p>
//                   <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
//                     {formatTimeAgo(entry.createdAt)}
//                   </p>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>
//       </section>

//       {/* Quick Actions Grid */}
//       <section className="space-y-4">
//         <div className="flex items-center justify-between">
//           <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
//             Quick Actions
//           </p>
//         </div>

//         <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
//           {quickActions.map((action) => {
//             const Icon = action.icon;
//             return (
//               <Link
//                 key={action.label}
//                 href={action.href}
//                 className="group flex items-start gap-4 border border-rule bg-paper px-5 py-4 transition-colors hover:border-ink hover:bg-paper-subtle/50"
//               >
//                 <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-rule bg-paper-subtle/60 text-ink-muted transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
//                   <Icon className="h-3.5 w-3.5" />
//                 </div>
//                 <div className="min-w-0">
//                   <p className="font-serif text-base text-ink group-hover:text-gray-400">
//                     {action.label}
//                   </p>
//                   <p className="mt-0.5 text-xs text-ink-muted">{action.desc}</p>
//                 </div>
//               </Link>
//             );
//           })}
//         </div>
//       </section>
//     </div>
//   );
// }

"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  FilePlus2,
  FileText,
  Image as ImageIcon,
  Newspaper,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useAdminOverviewQuery,
  type OverviewData,
  type OverviewStats,
  type RecentAuditItem,
  type RecentPostItem,
} from "@/hooks/use-overview";

export type { OverviewStats, RecentPostItem, RecentAuditItem };

interface AdminOverviewClientProps {
  user: {
    name?: string | null;
    role: string;
  };
  initialData?: OverviewData;
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function formatTimeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function AdminOverviewClient({
  user,
  initialData,
}: AdminOverviewClientProps) {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useAdminOverviewQuery(initialData ? { initialData } : undefined);

  const stats: OverviewStats = data?.stats ?? {
    publishedPosts: 0,
    draftPosts: 0,
    pendingApprovals: 0,
    booksCount: 0,
    pressCount: 0,
    activeUsers: 0,
  };
  const recentPosts = data?.recentPosts ?? [];
  const recentAudit = data?.recentAudit ?? [];

  const firstName = user.name?.trim().split(/\s+/)[0] || "Editor";
  const role = String(user.role).toUpperCase();
  const isAdmin = role === "ADMIN";
  const canApprove = role === "APPROVER" || role === "ADMIN";

  const metrics = [
    {
      label: "Published Essays",
      value: stats.publishedPosts,
      sub: `${stats.draftPosts} in draft`,
      href: "/admin/words",
      icon: FileText,
    },
    {
      label: "Pending Review",
      value: stats.pendingApprovals,
      sub: canApprove ? "Awaiting approval" : "Submitted items",
      href: "/admin/approvals",
      icon: ShieldCheck,
      highlight: stats.pendingApprovals > 0,
    },
    {
      label: "Books Catalog",
      value: stats.booksCount,
      sub: "Published volumes",
      href: "/admin/books",
      icon: BookOpen,
    },
    {
      label: "Press & Media",
      value: stats.pressCount,
      sub: `${stats.activeUsers} active desk ${stats.activeUsers === 1 ? "member" : "members"}`,
      href: "/admin/press",
      icon: Newspaper,
    },
  ];

  const quickActions = [
    {
      label: "New Essay",
      desc: "Draft a blog post or reflection",
      href: "/admin/words",
      icon: FilePlus2,
      show: true,
    },
    {
      label: "Add Book",
      desc: "Update catalog & metadata",
      href: "/admin/books",
      icon: BookOpen,
      show: true,
    },
    {
      label: "Curate Press",
      desc: "Link interviews & articles",
      href: "/admin/press",
      icon: Newspaper,
      show: true,
    },
    {
      label: "Media Library",
      desc: "Upload archival photography",
      href: "/admin/media",
      icon: ImageIcon,
      show: true,
    },
    {
      label: "Approvals",
      desc: "Review pending submissions",
      href: "/admin/approvals",
      icon: ShieldCheck,
      show: canApprove,
    },
    {
      label: "Manage Users",
      desc: "Provision roles & access",
      href: "/admin/users",
      icon: Users,
      show: isAdmin,
    },
  ].filter((a) => a.show);

  return (
    <div className="space-y-10">
      {/* Masthead */}
      <section className="flex flex-col justify-between gap-6 rounded-3xl border border-rule bg-paper-subtle/50 p-6 shadow-2xs md:flex-row md:items-end md:p-8">
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            Editorial Control ·{" "}
            {new Intl.DateTimeFormat("en-GB", { dateStyle: "full" }).format(
              new Date(),
            )}
          </p>
          <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Good day, <span className="italic">{firstName}</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            Manage publications, curate press archives, review editorial drafts,
            and oversee access to the official Dr. Godswill Ihetu archive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-rule bg-paper px-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin text-accent" : ""}`}
            />
            <span>{isFetching ? "Syncing" : "Refresh"}</span>
          </button>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/" target="_blank" rel="noopener noreferrer" />}
            className="h-9 rounded-full border-rule bg-paper px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink hover:border-ink hover:bg-paper-subtle"
          >
            <span>Open Live Site</span>
            <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href="/admin/words" />}
            className="h-9 rounded-full bg-accent px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-paper hover:bg-accent-hover"
          >
            <FilePlus2 className="mr-1.5 h-3.5 w-3.5" />
            <span>Write Essay</span>
          </Button>
        </div>
      </section>

      {isError && (
        <div className="rounded-2xl border border-red-300/80 bg-red-50 px-5 py-3.5 text-xs text-red-800">
          {error?.message || "Failed to refresh overview data."}
        </div>
      )}

      {/* Primary KPI Strip */}
      <section
        aria-label="Archive metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Link
              key={metric.label}
              href={metric.href}
              className="group flex flex-col justify-between rounded-3xl border border-rule bg-paper-subtle/40 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-paper hover:shadow-md hover:shadow-black/5"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  {metric.label}
                </span>
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    metric.highlight
                      ? "text-accent"
                      : "text-ink-muted group-hover:text-accent"
                  }`}
                />
              </div>

              <div className="mt-6 flex items-baseline justify-between gap-2">
                <span className="font-serif text-4xl font-normal tracking-tight text-ink">
                  {isLoading && !data ? "—" : metric.value}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted group-hover:text-accent">
                  {metric.sub}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Two-column Content Desk */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left 2 Columns: Recent Essays */}
        <div className="overflow-hidden rounded-3xl border border-rule bg-paper lg:col-span-2">
          <div className="flex items-center justify-between border-b border-rule px-6 py-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                Editorial Pipeline
              </p>
              <h3 className="mt-0.5 font-serif text-xl text-ink">
                Recent Essays &amp; Drafts
              </h3>
            </div>
            <Link
              href="/admin/words"
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-accent"
            >
              View All
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <FileText className="mb-3 h-6 w-6 text-ink-muted/60" />
              <p className="font-serif text-lg text-ink">No essays yet</p>
              <p className="mt-1 max-w-xs text-xs text-ink-muted">
                Start drafting reflections, speeches, or archival notes for the
                public journal.
              </p>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/admin/words" />}
                className="mt-5 rounded-full border-rule font-mono text-[10px] uppercase tracking-[0.16em]"
              >
                Create First Essay
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-rule">
              {recentPosts.map((post) => (
                <li key={post.id}>
                  <Link
                    href="/admin/words"
                    className="group flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-paper-subtle/60 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-serif text-base text-ink group-hover:text-accent">
                        {post.title}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                        Updated {formatDate(post.updatedAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                          post.status === "PUBLISHED"
                            ? "border-accent bg-accent text-paper"
                            : post.status === "PENDING" ||
                                post.status === "IN_REVIEW"
                              ? "border-accent/40 bg-paper text-accent"
                              : "border-rule bg-paper-subtle text-ink-muted"
                        }`}
                      >
                        {post.status}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right Column: Audit Feed */}
        <div className="overflow-hidden rounded-3xl border border-rule bg-paper">
          <div className="flex items-center justify-between border-b border-rule px-6 py-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                Governance
              </p>
              <h3 className="mt-0.5 font-serif text-xl text-ink">
                Recent Activity
              </h3>
            </div>
            {canApprove && (
              <Link
                href="/admin/approvals"
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-accent"
              >
                Audit
              </Link>
            )}
          </div>

          {recentAudit.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Clock className="mx-auto mb-2.5 h-5 w-5 text-ink-muted/60" />
              <p className="text-xs text-ink-muted">
                Activity will appear here as entries are created, linked, or
                approved.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-rule">
              {recentAudit.map((entry) => (
                <li key={entry.id} className="px-6 py-3.5">
                  <p className="text-xs text-ink">
                    <span className="font-medium">{entry.actorName}</span>{" "}
                    <span className="text-ink-muted">
                      {entry.action.replaceAll("_", " ").toLowerCase()}
                    </span>{" "}
                    <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                      {entry.entityType}
                    </span>
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                    {formatTimeAgo(entry.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section className="space-y-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
          Quick Actions
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                href={action.href}
                className="group flex items-start gap-4 rounded-2xl border border-rule bg-paper px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-paper-subtle/50"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-rule bg-paper-subtle/70 text-ink-muted transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-paper">
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base text-ink group-hover:text-accent">
                    {action.label}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">{action.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
