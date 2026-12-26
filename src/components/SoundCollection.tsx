"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, Check, Headphones } from "lucide-react";

import { getCategories } from "@/features/categories/actions/category.action";
import { useActionQuery } from "@/hooks/useActionQuery";
import { Link } from "@/i18n/routing";

export default function SoundCollection() {
  const t = useTranslations("homeBelow.collection");
  // Reuse the header's cached categories to target the audio collection
  const { data } = useActionQuery(["categories"], getCategories);
  const audioCategory = (data ?? []).find((category) =>
    /هدفون|صدا|audio|headphone|earbud/i.test(category.name)
  );
  const href = audioCategory
    ? `/search?category=${encodeURIComponent(audioCategory.name)}`
    : "/search";

  const bullets = [t("bullet1"), t("bullet2"), t("bullet3")];

  return (
    <section
      id="collection"
      aria-labelledby="collection-title"
      className="w-full py-12"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="relative isolate overflow-hidden rounded-3xl bg-night ring-1 ring-black/5 dark:ring-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-24 -top-24 size-80 rounded-full bg-brand/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -start-24 size-80 rounded-full bg-brand-ink/10 blur-3xl"
          />

          <div className="grid items-stretch lg:grid-cols-2">
            <div className="relative z-10 flex flex-col justify-center p-6 sm:p-10 lg:p-14">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-brand-ink-soft">
                <Headphones aria-hidden="true" className="size-3.5" />
                {t("badge")}
              </span>

              <h2
                id="collection-title"
                className="mt-4 text-balance text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl"
              >
                {t("title")}
              </h2>

              <p className="mt-3 max-w-xl text-pretty text-sm leading-7 text-white/70 sm:text-base">
                {t("description")}
              </p>

              <ul className="mt-6 space-y-3">
                {bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-3 text-sm text-white/80"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/10">
                      <Check
                        aria-hidden="true"
                        className="size-3.5 text-brand-ink"
                      />
                    </span>
                    {bullet}
                  </li>
                ))}
              </ul>

              <Link
                href={href}
                className="group mt-8 inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-night transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
              >
                {t("cta")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                />
              </Link>
            </div>

            <div className="relative min-h-72 sm:min-h-80 lg:min-h-[30rem]">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(59,130,246,0.18),transparent_65%)]"
              />
              <Image
                src="/images/headphone/01.png"
                alt={t("imageAlt")}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain mix-blend-screen brightness-[1.08] contrast-[1.04]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
