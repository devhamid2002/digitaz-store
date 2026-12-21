import { getTranslations } from "next-intl/server";
import Image from "next/image";

const bannerKeys = ["banner1", "banner2", "banner3"] as const;

const bannerImages = [
  "/images/headphone/06.png",
  "/images/mobile/05.png",
  "/images/headphone/07.png",
];

// The middle promo is the seasonal highlight: a saturated brand panel flanked
// by frosted glass cards so the row reads as a deliberate composition.
type BannerTone = "light" | "featured";

const bannerTones: BannerTone[] = ["light", "featured", "light"];

const toneStyles: Record<
  BannerTone,
  {
    card: string;
    glow: string;
    title: string;
    label: string;
    price: string;
    oldPrice: string;
  }
> = {
  light: {
    card: "border-white bg-[linear-gradient(145deg,rgba(255,255,255,0.98)_0%,rgba(239,246,255,0.94)_56%,rgba(219,234,254,0.9)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.4),0_1px_2px_rgba(23,37,84,0.06),0_14px_28px_-20px_rgba(23,37,84,0.3),0_32px_64px_-40px_rgba(33,97,232,0.38)] ring-brand/10 hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.4),0_2px_4px_rgba(23,37,84,0.08),0_20px_36px_-20px_rgba(23,37,84,0.35),0_40px_76px_-40px_rgba(33,97,232,0.5)] hover:ring-brand/25 dark:border-white/10 dark:bg-[linear-gradient(145deg,rgba(23,37,84,0.55)_0%,rgba(20,21,26,0.96)_46%,rgba(30,32,38,0.98)_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_30px_80px_-40px_rgba(37,99,235,0.35)] dark:ring-white/5 dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_30px_80px_-40px_rgba(37,99,235,0.45)] dark:hover:ring-brand-ink/25",
    glow: "bg-brand/15 dark:bg-brand/20",
    title: "text-gray-900 dark:text-white",
    label: "text-gray-600 dark:text-gray-400",
    price: "text-red-600 dark:text-red-400",
    oldPrice: "text-gray-500 dark:text-gray-500",
  },
  featured: {
    card: "border-brand-ink/25 bg-[linear-gradient(135deg,#2563eb_0%,#2161e8_52%,#1e40af_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_2px_rgba(23,37,84,0.12),0_16px_32px_-20px_rgba(23,37,84,0.45),0_36px_72px_-40px_rgba(33,97,232,0.75)] ring-white/15 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_2px_4px_rgba(23,37,84,0.14),0_22px_40px_-20px_rgba(23,37,84,0.5),0_44px_84px_-40px_rgba(33,97,232,0.85)] hover:ring-white/30 dark:border-white/10 dark:bg-[linear-gradient(135deg,#1e3a8a_0%,#172554_52%,#0f172a_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_30px_80px_-40px_rgba(37,99,235,0.45)] dark:ring-white/10 dark:hover:ring-brand-ink/30",
    glow: "bg-white/15 dark:bg-brand-ink/15",
    title: "text-white",
    label: "text-brand-soft dark:text-brand-ink-soft",
    price: "text-white",
    oldPrice: "text-white/60",
  },
};

export default async function PromoBanners() {
  const t = await getTranslations("promoBanners");

  return (
    <div className="w-full py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bannerKeys.map((key, index) => {
            const tone = toneStyles[bannerTones[index]];
            return (
              <div
                key={key}
                className={`group relative isolate flex h-64 items-center justify-between gap-4 overflow-hidden rounded-3xl border p-5 ring-1 transition-all duration-300 hover:-translate-y-1 sm:h-72 sm:gap-5 sm:p-6 lg:col-span-1 lg:p-7 ${
                  index === 2 ? "md:col-span-2" : ""
                } ${tone.card}`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -end-10 -top-12 size-36 rounded-full blur-3xl ${tone.glow}`}
                />

                <div className="relative flex min-w-0 flex-1 flex-col justify-center text-start">
                  <h2
                    className={`text-balance text-base font-bold leading-7 sm:text-lg ${tone.title}`}
                  >
                    {t(`${key}.title`)}
                  </h2>

                  <p className={`mt-3 text-xs font-medium ${tone.label}`}>
                    {t(`${key}.priceLabel`)}
                  </p>
                  <p
                    className={`mt-0.5 text-xl font-extrabold leading-tight tabular-nums sm:text-2xl ${tone.price}`}
                  >
                    {t(`${key}.price`)}
                  </p>

                  {key === "banner3" && (
                    <p
                      className={`mt-1 text-xs font-medium line-through tabular-nums ${tone.oldPrice}`}
                    >
                      {t(`${key}.oldPrice`)}
                    </p>
                  )}
                </div>

                <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl bg-night shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_18px_32px_-18px_rgba(23,37,84,0.65)] ring-1 ring-white/15 transition-all duration-300 group-hover:ring-white/30 sm:size-36 lg:size-40 dark:ring-white/15 dark:group-hover:ring-brand-ink/30">
                  <Image
                    src={bannerImages[index]}
                    alt={t(`${key}.title`)}
                    fill
                    sizes="(max-width: 640px) 112px, (max-width: 1024px) 144px, 160px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,rgba(33,97,232,0.2)_0%,rgba(20,21,26,0.02)_45%,rgba(14,16,24,0.5)_100%)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
