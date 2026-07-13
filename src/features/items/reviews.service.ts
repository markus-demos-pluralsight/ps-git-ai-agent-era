import {PrismaClientKnownRequestError} from "@prisma/client/runtime/client";
import {prisma} from "../../config/prisma";
import {Review, ReviewDTO} from "../types";

export function getItemReview(
  itemId: number,
  reviewId: string,
): Promise<Review | null> {
  return prisma.review.findFirst({
    where: {
      id: reviewId,
      itemId: itemId,
    },
  });
}

export function getItemReviews(itemId: number): Promise<Review[]> {
  return prisma.review.findMany({
    where: {
      itemId: itemId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export function createItemReview(
  itemId: number,
  review: ReviewDTO,
): Promise<Review | null> {
  return prisma.review
    .create({
      data: {
        itemId: itemId,
        customerId: review.customerId,
        rating: review.rating,
        content: review.content,
      },
    })
    .catch((error: unknown) => {
      if (
        error instanceof PrismaClientKnownRequestError &&
        (error as PrismaClientKnownRequestError).code == "P2003"
      ) {
        return Promise.resolve(null);
      } else {
        throw error;
      }
    });
}

export function deleteItemReview(
  itemId: number,
  reviewId: string,
): Promise<Review | null> {
  return getItemReview(itemId, reviewId).then((review) => {
    if (review == null) {
      return null;
    }

    return prisma.review.delete({
      where: {
        id: reviewId,
      },
    });
  });
}
