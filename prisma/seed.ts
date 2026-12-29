import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "../generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();

  if (!email) {
    throw new Error("Set SEED_ADMIN_EMAIL in your .env file.");
  }

  const firstName = (process.env.SEED_ADMIN_FIRST_NAME ?? "Archive").trim();

  const lastName = (process.env.SEED_ADMIN_LAST_NAME ?? "Admin").trim();

  const name = `${firstName} ${lastName}`.trim();

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      firstName,
      lastName,
      role: Role.ADMIN,
      isActive: true,
    },
    create: {
      email,
      name,
      firstName,
      lastName,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  console.log(`Active ADMIN created: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
