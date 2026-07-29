import {Item, ItemDTO, ItemDetail} from "../types";

import {prisma} from "../../config/prisma";
import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";

export function getItems(
  sortBy: "id" | "name" = "id",
  sortDirection: "asc" | "desc" = "asc",
): Promise<Item[]> {
  return prisma.item.findMany({
    orderBy: {
      [sortBy]: sortDirection,
    },
    select: {
      id: true,
      name: true,
      categoryId: true,
      category: true,
    },
  });
}

export function getItemDetail(itemId: number): Promise<ItemDetail | null> {
  return prisma.item.findFirst({
    where: {id: itemId},
    include: {
      category: true,
    },
  });
}

export function upsertItem(item: ItemDTO): Promise<Item | null> {
  return prisma.item.upsert({
    where: {
      id: item.id || -1,
    },
    update: {
      name: item.name,
      description: item.description,
      categoryId: item.categoryId,
    },
    create: {
      name: item.name,
      description: item.description,
      categoryId: item.categoryId,
    },
    include: {
      category: true,
    },
  });
}

export function deleteItem(itemId: number): Promise<Item | null> {
  return prisma.item
    .delete({
      where: {id: itemId},
      include: {
        category: true,
      },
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
