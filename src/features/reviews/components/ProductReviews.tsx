"use client";

import { useState, type ReactNode } from "react";
import { CalendarDays, MessageSquarePlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import StarRating from "@/components/StarRating";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Link, useRouter } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatReviewDateTime, type Locale } from "@/utils/format";
import type { Review } from "../types/review";
import ReviewDialogForm from "./ReviewDialogForm";

type Props = {
  slug: string;
  productName: string;
  initialReviews: Review[];
  isAuthenticated: boolean;
  summarySlot?: ReactNode;
  rating?: number;
  ratingCount?: number;
};

export default function ProductReviews({
  slug,
  productName,
  initialReviews,
  isAuthenticated,
  summarySlot,
  rating,
  ratingCount,
}: Props) {
  const t = useTranslations("reviews");
  const locale = useLocale() as Locale;
  const router = useRouter();

  const [reviews, setReviews] = useState(initialReviews);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const handleSaved = (review: Review) => {
    setReviews((current) => [review, ...current]);
    setHasSubmitted(true);
    setDialogOpen(false);
    // Refresh the server page so the product rating aggregate stays in sync.
    router.refresh();
  };

  const callbackUrl = encodeURIComponent(`/${locale}/product/${slug}`);

  const ratingSummary =
    rating !== undefined &&
    ratingCount !== undefined &&
    rating > 0 &&
    ratingCount > 0
      ? {
          rating,
          ratingCount,
          formattedRating: new Intl.NumberFormat(
            locale === "fa" ? "fa-IR" : "en-US",
            { maximumFractionDigits: 1 }
          ).format(rating),
        }
      : null;

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 sm:text-xl dark:text-gray-100">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {t("subtitle", { count: reviews.length })}
          </p>
        </div>

        {isAuthenticated ? (
          <Button
            type="button"
            onClick={() => setDialogOpen(true)}
            disabled={hasSubmitted}
          >
            <MessageSquarePlus aria-hidden="true" />
            {hasSubmitted ? t("alreadyReviewed") : t("writeReview")}
          </Button>
        ) : (
          <Link
            href={`/auth/sign-in?callbackUrl=${callbackUrl}`}
            className={cn(buttonVariants())}
          >
            {t("signInToReview")}
          </Link>
        )}
      </div>

      {ratingSummary && (
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950/40">
          <span className="text-2xl font-bold leading-none text-gray-900 dark:text-gray-100">
            {ratingSummary.formattedRating}
          </span>
          <StarRating rating={ratingSummary.rating} size={16} />
          <span className="text-xs text-gray-500 sm:text-sm dark:text-gray-400">
            {t("averageRating")} ·{" "}
            {t("ratingsCount", { count: ratingSummary.ratingCount })}
          </span>
        </div>
      )}

      {summarySlot}

      {reviews.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          {t("empty")}
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                  {review.author || t("user")}
                </h3>
                <StarRating rating={review.rating} size={14} />
              </div>

              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-gray-600 dark:text-gray-400">
                {review.comment}
              </p>

              <div className="mt-4 flex items-center justify-end gap-3 text-xs text-gray-500 dark:text-gray-400">
                <time
                  dateTime={review.createdAt}
                  className="flex items-center gap-1.5"
                >
                  <CalendarDays size={14} aria-hidden="true" />
                  {formatReviewDateTime(review.createdAt, locale)}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent closeLabel={t("close")}>
          <ReviewDialogForm
            slug={slug}
            productName={productName}
            onSaved={handleSaved}
            onCancel={() => setDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
