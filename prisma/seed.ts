import "dotenv/config";
import {PrismaClient} from "@prisma/client";
import {PrismaBetterSqlite3} from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/carved-rock.db",
});

const prisma = new PrismaClient({adapter});

type CategorySeedData = {
  title: string;
  description: string;
};

const categoriesToSeed: CategorySeedData[] = [
  {
    title: "Camping Gear",
    description: "Outdoor essentials for tents, camp cooking, and shelter.",
  },
  {
    title: "Apparel",
    description: "Performance clothing for trails and changing weather.",
  },
  {
    title: "Hydration",
    description: "Reusable bottles, reservoirs, and hydration accessories.",
  },
  {
    title: "Navigation",
    description: "Navigation and safety tools for outdoor adventures.",
  },
];

async function seedItemCategories(): Promise<void> {
  const categories = await prisma.$transaction(
    categoriesToSeed.map((category) =>
      prisma.category.upsert({
        where: {title: category.title},
        update: {description: category.description},
        create: category,
      }),
    ),
  );

  await assignRandomCategoriesToExistingItems(categories.map((c) => c.id));
}

async function assignRandomCategoriesToExistingItems(
  categoryIds: number[],
): Promise<void> {
  if (categoryIds.length === 0) {
    return;
  }

  const items = await prisma.item.findMany({
    select: {id: true},
  });

  await prisma.$transaction(
    items.map((item) => {
      const categoryId =
        categoryIds[Math.floor(Math.random() * categoryIds.length)];
      return prisma.item.update({
        where: {id: item.id},
        data: {categoryId},
      });
    }),
  );
}

async function main() {
  await seedItemCategories();
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
