import "next-auth";
import type { Role } from "../../generated/prisma/client";

declare module "next-auth" {
  interface User {
    role?: Role;
    isActive?: boolean;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: Role;
      isActive: boolean;
    };
  }
}
