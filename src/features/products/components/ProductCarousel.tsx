"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import type { Product } from "../types/product";
import CarouselProductCard, { type CarouselVariant } from "./CarouselProductCard";

interface ProductCarouselProps {
  products: Product[];
  isLoading?: boolean;
  variant: CarouselVariant;
  badgeFallback?: string;
}

const arrowStyles: Record<CarouselVariant, string> = {
  brand:
    "bg-white text-brand hover:bg-brand-soft focus-visible:ring-white focus-visible:ring-offset-brand dark:bg-night-surface dark:text-brand-ink dark:ring-1 dark:ring-white/10 dark:hover:bg-white/10 dark:focus-visible:ring-brand-ink dark:focus-visible:ring-offset-brand-deep",
  night:
    "bg-white text-brand ring-1 ring-brand/15 hover:bg-brand-soft hover:ring-brand/30 focus-visible:ring-brand focus-visible:ring-offset-white dark:bg-night-surface dark:text-brand-ink dark:ring-white/10 dark:hover:bg-white/10 dark:hover:ring-white/10 dark:focus-visible:ring-brand-ink dark:focus-visible:ring-offset-night",
};

export default function ProductCarousel({
  products,
  isLoading = false,
  variant,
  badgeFallback,
}: ProductCarouselProps) {
  const t = useTranslations("homeBelow.carousels");
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    // RTL tracks scroll negative from the inline start; abs() normalizes both
    const offset = Math.abs(track.scrollLeft);
    const maxOffset = Math.max(0, track.scrollWidth - track.clientWidth);
    // Snap alignment rests inside the track's inline padding, so ignore that
    // inset when deciding whether either end of the rail has been reached.
    const edgeTolerance = Math.max(
      2,
      (parseFloat(getComputedStyle(track).paddingInlineStart) || 0) + 1
    );
    const hasOverflow = maxOffset > edgeTolerance;
    setCanScrollPrev(hasOverflow && offset > edgeTolerance);
    setCanScrollNext(hasOverflow && offset < maxOffset - edgeTolerance);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // Wait a frame so the track measures the freshly rendered cards
    const frame = requestAnimationFrame(updateScrollState);
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(track);
    window.addEventListener("resize", updateScrollState);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [products.length, isLoading, updateScrollState]);

  function scrollByPage(direction: "prev" | "next") {
    const track = trackRef.current;
    if (!track) return;

    const isRtl = getComputedStyle(track).direction === "rtl";
    const step = Math.max(track.clientWidth * 0.85, 220);
    // In RTL the next items sit to the physical left, so the offset flips
    const delta = (direction === "next" ? 1 : -1) * step * (isRtl ? -1 : 1);
    track.scrollBy({ left: delta, behavior: "smooth" });
  }

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-hidden" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "w-[196px] shrink-0 rounded-2xl p-3 sm:w-[224px]",
              variant === "brand"
                ? "bg-white dark:bg-night-surface dark:ring-1 dark:ring-white/10"
                : "bg-white shadow-[0_14px_30px_-20px_rgba(23,37,84,0.35)] dark:bg-night-surface dark:shadow-none"
            )}
          >
            <div className="aspect-square w-full animate-pulse rounded-xl bg-gray-200 dark:bg-white/10" />
            <div className="mt-3 h-3 w-1/3 animate-pulse rounded bg-gray-200 dark:bg-white/10" />
            <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-gray-200 dark:bg-white/10" />
            <div className="mt-5 h-4 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative min-w-0">
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        role="list"
        className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div key={product.id} role="listitem" className="snap-start">
            <CarouselProductCard
              product={product}
              variant={variant}
              badgeFallback={badgeFallback}
            />
          </div>
        ))}
      </div>

      {products.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => scrollByPage("prev")}
            disabled={!canScrollPrev}
            aria-label={t("previous")}
            className={cn(
              "absolute start-0 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-xl shadow-md transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-0",
              arrowStyles[variant]
            )}
          >
            <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
          </button>

          <button
            type="button"
            onClick={() => scrollByPage("next")}
            disabled={!canScrollNext}
            aria-label={t("next")}
            className={cn(
              "absolute end-0 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-xl shadow-md transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-0",
              arrowStyles[variant]
            )}
          >
            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </button>
        </>
      )}
    </div>
  );
}
