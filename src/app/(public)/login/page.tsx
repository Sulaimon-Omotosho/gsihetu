import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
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

  console.log("Session:", session);

  if (isAuthorizedAdmin) {
    redirect(callbackUrl);
  }

  const errorMessage = params.error
    ? (errorMessages[params.error] ?? errorMessages.Default)
    : null;

  return (
    <div className="mx-auto my-auto w-full max-w-md border-t-2 border-ink bg-paper-subtle/60 px-8 py-12 shadow-sm sm:px-10">
      <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">
        Portfolio Administration
      </p>

      <h1 className="mt-3 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
        Sign in to the Desk
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        Authorized editors and approvers can upload essays, manage books, and
        curate press links using their provisioned Google account.
      </p>

      {errorMessage && (
        <div
          role="alert"
          className="mt-6 border border-accent/40 bg-accent/5 px-4 py-3 text-xs leading-relaxed text-ink"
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
          className="group flex w-full cursor-pointer items-center justify-center gap-3 rounded-none border border-ink bg-ink px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-gray transition-[border-radius,background-color] duration-300 ease-out hover:rounded-[28px] hover:border-accent hover:bg-accent"
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
          >
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
          Sign in with Google
        </button>
      </form>

      <p className="mt-6 border-t border-rule pt-5 text-xs leading-relaxed text-ink-muted">
        Access is invite-only. Inactive or unrecognized Google accounts are
        automatically blocked.
      </p>
    </div>
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  return (
    <main className="flex min-h-screen w-full flex-col justify-between bg-paper px-6 py-10 text-ink">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-rule pb-5">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:-translate-x-1" />
          Back to Portfolio
        </Link>

        <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          Official Desk
        </span>
      </div>

      {/* Dynamic Login Card */}
      <Suspense
        fallback={
          <div className="mx-auto my-auto w-full max-w-md border-t-2 border-ink/20 bg-paper-subtle/40 px-8 py-12 text-center text-xs uppercase tracking-[0.16em] text-ink-muted">
            Loading sign-in…
          </div>
        }
      >
        <LoginCard searchParams={searchParams} />
      </Suspense>

      {/* Bottom Sign-off */}
      <div className="mx-auto w-full max-w-5xl border-t border-rule pt-5 text-center text-xs text-ink-muted">
        Dr. Godswill Ihetu · Clarity endures.
      </div>
    </main>
  );
}
