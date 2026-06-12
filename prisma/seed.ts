import "dotenv/config";
import {PrismaClient} from "@prisma/client";
import {PrismaBetterSqlite3} from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/carved-rock.db",
});

const prisma = new PrismaClient({adapter});

// Add seed operations here as separate functions, for example:
// async function seedUsers() {
//   await prisma.user.create({ data: { ... } });
// }

async function main() {
  console.log(
    "Prisma seed scaffold initialized. No seed data has been created yet.",
  );

  // call additional seed functions here, for example:
  // await seedUsers();
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
