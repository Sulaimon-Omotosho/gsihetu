import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { PrismaPg } from "@prisma/adapter-pg";
import { redirect } from "next/navigation";
import { PrismaClient, Role } from "../../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const adapterPg = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: adapterPg,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

function splitName(fullName?: string | null) {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: undefined, lastName: undefined };
  if (parts.length === 1) return { firstName: parts[0], lastName: undefined };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "database",
    maxAge: 60 * 60 * 24 * 7,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      // Safe here ONLY because callbacks.signIn strictly gates on verified email + active provisioned User
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") {
        return false;
      }

      const googleProfile = profile as
        | { email?: unknown; email_verified?: unknown }
        | undefined;

      const rawEmail =
        user.email ??
        (typeof googleProfile?.email === "string" ? googleProfile.email : null);

      const emailVerified =
        typeof googleProfile?.email_verified === "boolean"
          ? googleProfile.email_verified
          : false;

      if (!rawEmail || !emailVerified) {
        return false;
      }

      const normalizedEmail = rawEmail.trim().toLowerCase();

      const existing = await prisma.user.findFirst({
        where: {
          email: {
            equals: normalizedEmail,
            mode: "insensitive",
          },
        },
        select: {
          id: true,
          email: true,
          name: true,
          firstName: true,
          lastName: true,
          isActive: true,
          role: true,
        },
      });

      // Block unlisted or deactivated users before any Account link or Session is created
      if (!existing || !existing.isActive) {
        return false;
      }

      const parsed = splitName(user.name);
      const updates: {
        email?: string;
        name?: string;
        firstName?: string;
        lastName?: string;
        image?: string;
      } = {};

      if (existing.email !== normalizedEmail) updates.email = normalizedEmail;
      if (!existing.name && user.name) updates.name = user.name;
      if (!existing.firstName && parsed.firstName) {
        updates.firstName = parsed.firstName;
      }
      if (!existing.lastName && parsed.lastName) {
        updates.lastName = parsed.lastName;
      }
      if (user.image) updates.image = user.image;

      if (Object.keys(updates).length > 0) {
        await prisma.user.update({
          where: { id: existing.id },
          data: updates,
        });
      }

      user.id = existing.id;
      user.email = normalizedEmail;
      return true;
    },

    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.role = user.role ?? Role.EDITOR;
        session.user.isActive = user.isActive ?? false;
      }
      return session;
    },
  },
  events: {
    async linkAccount({ user, account }) {
      if (!user.id) return;
      await prisma.auditLog
        .create({
          data: {
            actorId: user.id,
            action: "CREATE",
            entityType: "USER",
            entityId: account.providerAccountId,
            snapshot: JSON.stringify({ provider: account.provider }),
            // metaJson: JSON.stringify({ provider: account.provider }),
          },
        })
        .catch(() => {
          // Ignore if AuditLog columns differ; keep auth flow non-blocking
        });
    },
  },
});

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.id || !session.user.isActive) {
    redirect("/login?next=/admin");
  }

  if (session.user.role !== Role.ADMIN) {
    redirect("/");
  }

  return session;
}
