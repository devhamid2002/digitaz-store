"use client";

import type { ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { FileText, ListChecks, MessageSquare, type LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Product } from "@/features/products/types/product";
import ProductReviews from "@/features/reviews/components/ProductReviews";
import type { Review } from "@/features/reviews/types/review";
import { cn } from "@/lib/utils";
import type { Locale } from "@/utils/format";

type TabValue = "description" | "specifications" | "reviews";

type Props = {
  product: Product;
  initialReviews: Review[];
  isAuthenticated: boolean;
  summarySlot?: ReactNode;
};

type SpecificationRow = {
  label: string;
  value: string;
};

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500 dark:border-neutral-800 dark:text-gray-400">
      {children}
    </p>
  );
}

export default function ProductTabs({
  product,
  initialReviews,
  isAuthenticated,
  summarySlot,
}: Props) {
  const t = useTranslations("product");
  const locale = useLocale() as Locale;

  const listSeparator = locale === "fa" ? "، " : ", ";

  const colorNames = product.specifications.colors
    .map((color) => color.name.trim())
    .filter(Boolean);
  const sizeNames = product.specifications.sizes
    .map((size) => size.trim())
    .filter(Boolean);
  const colorValue = colorNames.join(listSeparator);
  const sizeValue = sizeNames.join(listSeparator);

  const specificationRows: SpecificationRow[] = [
    ...(product.specifications.attributes ?? []).map((attribute) => ({
      label: attribute.label.trim(),
      value: attribute.value.trim(),
    })),
    { label: t("color"), value: colorValue },
    { label: t("size"), value: sizeValue },
  ].filter((row) => row.label.length > 0 && row.value.length > 0);

  const description = product.description.trim();

  const tabs: { value: TabValue; label: string; icon: LucideIcon }[] = [
    { value: "description", label: t("tabs.description"), icon: FileText },
    {
      value: "specifications",
      label: t("tabs.specifications"),
      icon: ListChecks,
    },
    { value: "reviews", label: t("tabs.reviews"), icon: MessageSquare },
  ];

  return (
    <Tabs.Root defaultValue="description" className="w-full">
      <Tabs.List
        aria-label={t("details")}
        className="grid w-full grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-neutral-800"
      >
        {tabs.map(({ value, label, icon: Icon }) => (
          <Tabs.Tab
            key={value}
            value={value}
            className="flex min-h-11 items-center justify-center gap-2 rounded-lg px-1.5 py-2 text-center text-xs font-medium leading-5 text-gray-600 transition-colors outline-none hover:text-gray-900 focus-visible:ring-3 focus-visible:ring-ring/50 data-active:bg-white data-active:text-brand data-active:shadow-sm sm:px-4 sm:text-sm dark:text-gray-400 dark:hover:text-gray-100 dark:data-active:bg-neutral-950 dark:data-active:text-white"
          >
            <Icon
              size={16}
              aria-hidden="true"
              className="hidden shrink-0 sm:block"
            />
            <span>{label}</span>
          </Tabs.Tab>
        ))}
      </Tabs.List>

      <Tabs.Panel
        value="description"
        keepMounted
        className="mt-6 outline-none [[hidden]]:hidden"
      >
        {description ? (
          <p className="max-w-4xl whitespace-pre-line text-sm leading-8 text-gray-600 sm:text-[15px] sm:leading-9 dark:text-gray-300">
            {description}
          </p>
        ) : (
          <EmptyState>{t("descriptionEmpty")}</EmptyState>
        )}
      </Tabs.Panel>

      <Tabs.Panel
        value="specifications"
        keepMounted
        className="mt-6 outline-none [[hidden]]:hidden"
      >
        {specificationRows.length === 0 ? (
          <EmptyState>{t("specificationsEmpty")}</EmptyState>
        ) : (
          <div className="relative overflow-hidden rounded-2xl border border-gray-200/60 bg-white/55 p-1.5 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.35)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03] dark:shadow-[0_18px_45px_-24px_rgba(0,0,0,0.7)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 end-[-3rem] h-52 w-52 rounded-full bg-gray-200/55 blur-3xl dark:bg-white/[0.045]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/20"
            />
            <div className="relative overflow-hidden rounded-xl border border-white/70 bg-white/45 backdrop-blur-md dark:border-white/[0.06] dark:bg-neutral-950/25">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200/70 bg-gray-50/70 hover:bg-gray-50/70 dark:border-white/10 dark:bg-white/[0.035] dark:hover:bg-white/[0.035]">
                    <TableHead className="h-auto w-[38%] px-4 py-3 text-start text-xs font-semibold whitespace-normal text-gray-500 sm:w-1/3 sm:px-5 sm:py-3.5 dark:text-gray-400">
                      {t("specification")}
                    </TableHead>
                    <TableHead className="h-auto px-4 py-3 text-start text-xs font-semibold whitespace-normal text-gray-500 sm:px-5 sm:py-3.5 dark:text-gray-400">
                      {t("specificationValue")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {specificationRows.map((row, index) => (
                    <TableRow
                      key={`${row.label}-${index}`}
                      className={cn(
                        "border-gray-200/60 transition-colors dark:border-white/[0.07]",
                        index % 2 === 1
                          ? "bg-gray-100/60 hover:bg-gray-100/75 dark:bg-white/[0.05] dark:hover:bg-white/[0.07]"
                          : "bg-white/25 hover:bg-white/40 dark:bg-white/[0.01] dark:hover:bg-white/[0.03]"
                      )}
                    >
                      <TableHead
                        scope="row"
                        className="h-auto w-[38%] px-4 py-3.5 text-start align-top text-[13px] font-medium leading-6 break-words whitespace-normal text-gray-500 sm:w-1/3 sm:px-5 sm:py-4 sm:text-sm dark:text-gray-400"
                      >
                        {row.label}
                      </TableHead>
                      <TableCell className="px-4 py-3.5 align-top text-[13px] leading-6 break-words whitespace-normal text-gray-900 sm:px-5 sm:py-4 sm:text-sm sm:leading-7 dark:text-gray-100">
                        {row.value}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </Tabs.Panel>

      <Tabs.Panel
        value="reviews"
        keepMounted
        className="mt-6 outline-none [[hidden]]:hidden"
      >
        <ProductReviews
          slug={product.slug}
          productName={product.name}
          initialReviews={initialReviews}
          isAuthenticated={isAuthenticated}
          summarySlot={summarySlot}
          rating={product.rating}
          ratingCount={product.ratingCount}
        />
      </Tabs.Panel>
    </Tabs.Root>
  );
}
