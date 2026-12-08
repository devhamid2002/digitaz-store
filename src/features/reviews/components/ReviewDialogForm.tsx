"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { ERROR_MESSAGE_KEYS } from "@/utils/actionResult";
import type { Review, ReviewFormValues } from "../types/review";
import { isReview, reviewFormSchema } from "../types/review.validator";

type Props = {
  slug: string;
  productName: string;
  onSaved: (review: Review) => void;
  onCancel: () => void;
};

export default function ReviewDialogForm({
  slug,
  productName,
  onSaved,
  onCancel,
}: Props) {
  const t = useTranslations("reviews");
  const tErrors = useTranslations("errors");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    mode: "onBlur",
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const response = await fetch(
        `/api/products/${encodeURIComponent(slug)}/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        }
      );

      const payload = (await response.json().catch(() => null)) as {
        data?: unknown;
        error?: { code?: string };
      } | null;

      if (!response.ok) {
        const key =
          typeof payload?.error?.code === "string"
            ? ERROR_MESSAGE_KEYS[payload.error.code]
            : undefined;

        toast.add({
          type: "error",
          title: key ? tErrors(key) : t("submitError"),
        });
        return;
      }

      if (!isReview(payload?.data)) {
        toast.add({ type: "error", title: t("submitError") });
        return;
      }

      toast.add({ type: "success", title: t("submitted") });
      onSaved(payload.data);
    } catch {
      toast.add({ type: "error", title: t("submitError") });
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-busy={isSubmitting}
      className="grid gap-4"
    >
      <DialogHeader>
        <DialogTitle>{t("dialogTitle")}</DialogTitle>
        <DialogDescription>
          {t("dialogSubtitle", { product: productName })}
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field data-invalid={Boolean(errors.rating)}>
          <FieldLabel>{t("rating")}</FieldLabel>
          <Controller
            control={control}
            name="rating"
            render={({ field }) => (
              <div
                role="radiogroup"
                aria-label={t("rating")}
                className="flex items-center gap-1"
              >
                {[1, 2, 3, 4, 5].map((value) => {
                  const isSelected = value <= field.value;

                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={field.value === value}
                      aria-label={t("ratingValue", { value })}
                      onClick={() => field.onChange(value)}
                      className={cn(
                        "rounded-full p-1 transition-colors hover:bg-amber-50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:hover:bg-amber-950/40",
                        isSelected
                          ? "text-amber-400"
                          : "text-gray-300 dark:text-gray-600"
                      )}
                    >
                      <Star
                        size={26}
                        aria-hidden="true"
                        className={isSelected ? "fill-current" : ""}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          />
          {errors.rating && <FieldError>{t("ratingInvalid")}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(errors.comment)}>
          <FieldLabel htmlFor="review-comment">{t("comment")}</FieldLabel>
          <Textarea
            id="review-comment"
            rows={4}
            placeholder={t("commentPlaceholder")}
            aria-invalid={Boolean(errors.comment)}
            {...register("comment")}
          />
          {errors.comment && <FieldError>{t("commentInvalid")}</FieldError>}
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("submitting") : t("submit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
