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

const targetReviewsPerItem = 3;
const reviewTemplates = [
  {rating: 5, content: "Excellent quality and exactly what I needed."},
  {rating: 4, content: "Works great and arrived quickly."},
  {rating: 3, content: "Solid product, but there is room for improvement."},
];

async function seedReviews() {
  const items = await prisma.item.findMany({
    select: {id: true},
    orderBy: {id: "asc"},
  });
  const customers = await prisma.customer.findMany({
    select: {id: true},
    orderBy: {name: "asc"},
  });

  if (items.length === 0 || customers.length === 0) {
    console.log("Skipping review seed. Items and customers are required.");
    return;
  }

  const reviewCountsByItem = await prisma.review.groupBy({
    by: ["itemId"],
    _count: {_all: true},
  });
  const countByItemId = new Map<number, number>(
    reviewCountsByItem.map((entry) => [entry.itemId, entry._count._all]),
  );

  const reviewsToCreate = items.flatMap((item, itemIndex) => {
    const existingCount = countByItemId.get(item.id) ?? 0;
    const missingCount = Math.max(0, targetReviewsPerItem - existingCount);

    return Array.from({length: missingCount}, (_, reviewIndex) => {
      const template =
        reviewTemplates[(itemIndex + reviewIndex) % reviewTemplates.length];
      const customer = customers[(itemIndex + reviewIndex) % customers.length];

      return {
        itemId: item.id,
        customerId: customer.id,
        rating: template.rating,
        content: template.content,
      };
    });
  });

  if (reviewsToCreate.length === 0) {
    console.log("Reviews already seeded for all items.");
    return;
  }

  await prisma.review.createMany({data: reviewsToCreate});
  console.log(`Created ${reviewsToCreate.length} reviews.`);
}

async function main() {
  await seedItemCategories();
  await seedReviews();
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
