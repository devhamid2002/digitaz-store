import { revalidatePath } from "next/cache";

import { locales } from "@/i18n/config";
import { jsonData, jsonError } from "@/lib/apiResponse";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Review } from "@/features/reviews/types/review";
import { reviewFormSchema } from "@/features/reviews/types/review.validator";

interface Params {
  params: Promise<{ slug: string }>;
}

interface ReviewRecord {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date;
  user: { name: string };
}

const reviewSelect = {
  id: true,
  rating: true,
  comment: true,
  createdAt: true,
  user: { select: { name: true } },
} as const;

// "NO_NAME" is the placeholder for accounts that have not set a name yet.
function serializeReview(review: ReviewRecord): Review {
  return {
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt.toISOString(),
    author: review.user.name === "NO_NAME" ? "" : review.user.name,
  };
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!product) {
      return jsonError("PRODUCT_NOT_FOUND", "Product not found.", 404);
    }

    const reviews = await prisma.review.findMany({
      where: { productId: product.id },
      orderBy: { createdAt: "desc" },
      select: reviewSelect,
    });

    return jsonData(reviews.map(serializeReview));
  } catch (error) {
    console.error("GET /api/products/[slug]/reviews failed:", error);
    return jsonError("REVIEWS_FETCH_FAILED", "Failed to fetch reviews.", 500);
  }
}

export async function POST(request: Request, { params }: Params) {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError(
      "AUTH_REQUIRED",
      "Please sign in to review this product.",
      401
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = reviewFormSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(
      "REVIEW_INVALID",
      "Please provide a rating and a review.",
      400
    );
  }

  try {
    const { slug } = await params;

    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true, slug: true },
    });

    if (!product) {
      return jsonError("PRODUCT_NOT_FOUND", "Product not found.", 404);
    }

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          productId: product.id,
          userId: session.user.id,
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        },
        select: reviewSelect,
      });

      // Fold the new rating into the catalog aggregate. The catalog count also
      // includes ratings without a written review, so it cannot be derived from
      // the Review table alone.
      const current = await tx.product.findUnique({
        where: { id: product.id },
        select: { rating: true, ratingCount: true },
      });

      const previousRating = current?.rating ?? 0;
      const previousCount = current?.ratingCount ?? 0;
      const nextCount = previousCount + 1;
      const nextRating =
        previousCount > 0
          ? (previousRating * previousCount + parsed.data.rating) / nextCount
          : parsed.data.rating;

      await tx.product.update({
        where: { id: product.id },
        data: {
          rating: Math.round(nextRating * 10) / 10,
          ratingCount: nextCount,
        },
      });

      return created;
    });

    for (const locale of locales) {
      revalidatePath(`/${locale}/product/${product.slug}`);
    }

    return jsonData(serializeReview(review), 201);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return jsonError(
        "REVIEW_ALREADY_EXISTS",
        "You have already reviewed this product.",
        409
      );
    }

    console.error("POST /api/products/[slug]/reviews failed:", error);
    return jsonError("REVIEW_SAVE_FAILED", "Failed to save review.", 500);
  }
}
