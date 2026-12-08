"use server";

import { toActionError } from "@/utils/actionError";
import { fetchInstance } from "@/utils/fetchInstance";
import type { ActionResult } from "@/utils/actionResult";
import type { Review, ReviewSummary } from "../types/review";
import { isReviewSummary, isReviews } from "../types/review.validator";

export async function getProductReviews(
  slug: string
): Promise<ActionResult<Review[]>> {
  try {
    const data = await fetchInstance<Review[]>(
      `/api/products/${encodeURIComponent(slug)}/reviews`,
      { cache: "no-store" }
    );

    if (!isReviews(data)) {
      return toActionError(null, "REVIEWS_FETCH_FAILED");
    }

    return { data };
  } catch (error) {
    console.error(`Failed to fetch reviews for ${slug}:`, error);
    return toActionError(error, "REVIEWS_FETCH_FAILED");
  }
}

export async function generateReviewSummery(
  slug: string
): Promise<ActionResult<ReviewSummary>> {
  try {
    const data = await fetchInstance<ReviewSummary>(
      `/api/products/${encodeURIComponent(slug)}/reviews/summary`,
      { cache: "no-store" }
    );

    if (!isReviewSummary(data)) {
      return toActionError(null, "REVIEW_SUMMARY_FAILED");
    }

    return { data };
  } catch (error) {
    // The summary route logs its own failures; the card renders the localized
    // error, so a duplicate console error would only pollute the dev overlay.
    return toActionError(error, "REVIEW_SUMMARY_FAILED");
  }
}