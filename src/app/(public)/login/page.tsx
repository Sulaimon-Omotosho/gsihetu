import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";
import { Role } from "../../../../generated/prisma/client";
import { auth, signIn } from "@/lib/auth";

export const instant = false;

export const metadata = {
  title: "Admin Sign In | Dr. Godswill Ihetu Archive",
  description: "Sign in to manage archive essays, books, and press links.",
};

const errorMessages: Record<string, string> = {
  AccessDenied:
    "This Google account is not authorized for the archive admin. Ask an administrator to activate your email first.",
  OAuthAccountNotLinked:
    "This email is already linked to a different sign-in method.",
  Default: "Unable to sign in right now. Please try again.",
};

function getSafeCallbackUrl(raw?: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/admin";
  }
  return raw;
}

async function LoginCard({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  await connection();
  const session = await auth();
  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(params.callbackUrl);

  const isAuthorizedAdmin =
    Boolean(session?.user?.id) &&
    Boolean(session?.user?.isActive) &&
    session?.user?.role === Role.ADMIN;

  if (isAuthorizedAdmin) {
    redirect(callbackUrl);
  }

  const errorMessage = params.error
    ? (errorMessages[params.error] ?? errorMessages.Default)
    : null;

  return (
    <div className="relative mx-auto my-auto w-full max-w-md">
      {/* Subtle ambient glow behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 rounded-[2.25rem] bg-gradient-to-br from-accent/15 via-transparent to-emerald-500/10 blur-2xl"
      />

      <div className="relative overflow-hidden rounded-[2rem] border border-rule/90 bg-paper/95 p-8 shadow-[0_28px_70px_-24px_rgba(26,26,24,0.22)] backdrop-blur-sm sm:p-10">
        {/* Top Accent Strip */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ink via-accent to-emerald-400"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/8 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-accent">
            <ShieldCheck className="h-3 w-3" />
            Portfolio Admin
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-rule/80 bg-paper-subtle/70 px-2.5 py-1 font-mono text-[10px] text-ink-muted">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Invite-only
          </span>
        </div>

        <div className="mt-6 space-y-2.5">
          <h1 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Sign in to the <span className="italic text-accent">Desk</span>
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            Authorized editors and approvers can upload essays, manage books,
            and curate press links using their provisioned Google account.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-300/80 bg-red-50/80 px-4 py-3 text-xs leading-relaxed text-red-900"
          >
            {errorMessage}
          </div>
        )}

        <form
          className="mt-8"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: callbackUrl });
          }}
        >
          <button
            type="submit"
            className="group flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-ink bg-ink px-6 text-xs font-medium uppercase tracking-[0.16em] text-paper shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:shadow-md"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            <span>Sign in with Google</span>
          </button>
        </form>

        <div className="mt-7 flex items-start gap-2.5 border-t border-rule/80 pt-5 text-xs leading-relaxed text-ink-muted">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
          <p>
            Access is restricted to active Google accounts provisioned by an
            administrator. Unrecognized sessions are automatically blocked.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  return (
    <main className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-paper via-paper to-paper-subtle/60 px-6 py-8 text-ink">
      {/* Subtle Top Bar Pill */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between rounded-full border border-rule/80 bg-paper/85 px-4 py-2.5 shadow-2xs backdrop-blur-md">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:bg-paper-subtle hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:-translate-x-1" />
          <span>Back to Portfolio</span>
        </Link>

        <span className="inline-flex items-center gap-2 rounded-full border border-rule/70 bg-paper-subtle/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Official Desk
        </span>
      </div>

      {/* Dynamic Login Card */}
      <Suspense
        fallback={
          <div className="mx-auto my-auto w-full max-w-md animate-pulse rounded-[2rem] border border-rule bg-paper-subtle/50 p-10 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
            Loading sign-in…
          </div>
        }
      >
        <LoginCard searchParams={searchParams} />
      </Suspense>

      {/* Bottom Sign-off Pill */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-center border-t border-rule/80 pt-5 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
        Dr. Godswill Ihetu · Clarity endures.
      </div>
    </main>
  );
}
