import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {prisma} from "../../config/prisma";
import {Category, CategoryDTO, Item} from "../types";

export function getCategories(): Promise<Category[]> {
  return prisma.category.findMany();
}

export function getItemsForCategory(categoryId: number): Promise<Item[]> {
  return prisma.item.findMany({
    where: {categoryId},
    include: {
      category: true,
    },
  });
}

export function createCategory(category: CategoryDTO): Promise<Category> {
  return prisma.category.create({
    data: category,
  });
}

export function deleteCategory(categoryId: number): Promise<Category | null> {
  return prisma.category
    .delete({
      where: {id: categoryId},
    })
    .catch((error: unknown) => {
      if (
        error instanceof PrismaClientKnownRequestError &&
        (error as PrismaClientKnownRequestError).code == "P2025"
      ) {
        return Promise.resolve(null);
      } else {
        throw error;
      }
    });
}
