import { z } from "zod";

export const reviewSchema = z.object({
  id: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string(),
  createdAt: z.string(),
  author: z.string(),
});

export const reviewsSchema = z.array(reviewSchema);

export const reviewFormSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(1000),
});

export const reviewSummarySchema = z.object({
  summary: z.string(),
});

export function isReview(value: unknown): value is z.infer<typeof reviewSchema> {
  return reviewSchema.safeParse(value).success;
}

export function isReviews(
  value: unknown
): value is z.infer<typeof reviewsSchema> {
  return reviewsSchema.safeParse(value).success;
}

export function isReviewSummary(
  value: unknown
): value is z.infer<typeof reviewSummarySchema> {
  return reviewSummarySchema.safeParse(value).success;
}
