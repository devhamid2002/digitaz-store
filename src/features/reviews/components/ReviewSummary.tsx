import { getTranslations } from "next-intl/server";
import { CircleAlert, Sparkles } from "lucide-react";

import { generateReviewSummery } from "../actions/review.action";

type Props = {
  slug: string;
};

const glassCard =
  "relative mt-6 overflow-hidden rounded-xl border border-gray-200/80 bg-white/60 p-5 shadow-lg shadow-gray-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:shadow-black/20";

function GlassBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-1/3 size-40 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-500/10"
      />
    </>
  );
}

function SummaryIcon({ error }: { error: boolean }) {
  return (
    <span
      className={
        error
          ? "flex size-8 shrink-0 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-600 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-400"
          : "flex size-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/20 bg-gradient-to-br from-sky-500/15 to-violet-500/15 text-sky-600 dark:border-sky-400/20 dark:text-sky-300"
      }
    >
      {error ? (
        <CircleAlert className="size-4" aria-hidden="true" />
      ) : (
        <Sparkles className="size-4" aria-hidden="true" />
      )}
    </span>
  );
}

export function ReviewSummarySkeleton() {
  return (
    <div className={glassCard}>
      <GlassBackdrop />
      <div className="relative">
        <div className="flex items-center gap-2.5">
          <div className="size-8 animate-pulse rounded-lg bg-gray-200 dark:bg-neutral-800" />
          <div className="h-4 w-40 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
          <div className="h-3 w-4/5 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  );
}

export default async function ReviewSummary({ slug }: Props) {
  const [result, t] = await Promise.all([
    generateReviewSummery(slug),
    getTranslations("reviews"),
  ]);

  const summary = "data" in result ? result.data.summary : "";
  const hasSummary = summary.trim().length > 0;

  return (
    <section className={glassCard}>
      <GlassBackdrop />
      <div className="relative">
        <div className="flex items-center gap-2.5">
          <SummaryIcon error={!hasSummary} />
          <h3 className="text-sm font-bold text-gray-900 sm:text-base dark:text-gray-100">
            {t("summaryTitle")}
          </h3>
        </div>
        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-700 dark:text-gray-300">
          {hasSummary ? summary : t("summaryError")}
        </p>
      </div>
    </section>
  );
}
