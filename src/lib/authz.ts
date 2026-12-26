// import { redirect } from "next/navigation";
// import { NextResponse } from "next/server";
// import type { Session } from "next-auth";
// import { auth } from "@/lib/auth";
// import type { Role } from "../../generated/prisma/client";

// export type AuthenticatedSession = Session & {
//   user: Session["user"] & {
//     id: string;
//     role: Role;
//     isActive: boolean;
//   };
// };

// export interface AuthzOptions {
//   /**
//    * "redirect" (default): Redirects to /login or /admin (best for Server Components).
//    * "throw": Throws AuthzError (best for API Routes and Server Actions).
//    */
//   onFailure?: "redirect" | "throw";
//   /** Where to send unauthenticated users when onFailure is "redirect". */
//   callbackUrl?: string;
//   /** Where to send authenticated users who lack the required role when redirecting. */
//   forbiddenRedirectTo?: string;
// }

// export class AuthzError extends Error {
//   status: 401 | 403;

//   constructor(message: string, status: 401 | 403) {
//     super(message);
//     this.name = "AuthzError";
//     this.status = status;
//   }
// }

// export function isRoleAllowed(role: Role, allowedRoles: readonly Role[]) {
//   return allowedRoles.includes(role);
// }

// /**
//  * Ensures the request has an active, authenticated session.
//  */
// export async function requireSession(
//   options: AuthzOptions = {},
// ): Promise<AuthenticatedSession> {
//   const { onFailure = "redirect", callbackUrl = "/admin" } = options;
//   const session = await auth();

//   if (!session?.user?.id || !session.user.isActive) {
//     if (onFailure === "throw") {
//       throw new AuthzError("Authentication required", 401);
//     }

//     const encoded = encodeURIComponent(callbackUrl);
//     redirect(`/login?callbackUrl=${encoded}`);
//   }

//   return session as AuthenticatedSession;
// }

// /**
//  * Ensures the request has an active session whose role is in `allowedRoles`.
//  */
// export async function requireRole(
//   allowedRoles: readonly Role[],
//   options: AuthzOptions = {},
// ): Promise<AuthenticatedSession> {
//   const {
//     onFailure = "redirect",
//     forbiddenRedirectTo = "/admin?error=Forbidden",
//   } = options;

//   const session = await requireSession(options);

//   if (!isRoleAllowed(session.user.role, allowedRoles)) {
//     if (onFailure === "throw") {
//       throw new AuthzError(
//         `Forbidden: requires one of [${allowedRoles.join(", ")}]`,
//         403,
//       );
//     }

//     redirect(forbiddenRedirectTo);
//   }

//   return session;
// }

// /**
//  * Converts AuthzError into a typed NextResponse for API route catch blocks.
//  */
// export function authzErrorResponse(error: unknown) {
//   if (error instanceof AuthzError) {
//     return NextResponse.json(
//       { error: error.message },
//       { status: error.status },
//     );
//   }

//   console.error("Unexpected authz error:", error);
//   return NextResponse.json({ error: "Internal server error" }, { status: 500 });
// }
