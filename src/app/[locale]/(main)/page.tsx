import FeaturesBar from "@/components/FeaturesBar";
import PromoBanners from "@/components/PromoBanners";
import Slider from "@/components/Slider";
import SoundCollection from "@/components/SoundCollection";
import CategoriesSection from "@/features/categories/components/CategoriesSection";
import BestSellersSection from "@/features/products/components/BestSellersSection";
import ProductShowcase from "@/features/products/components/ProductShowcase";
import SpecialOffersSection from "@/features/products/components/SpecialOffersSection";
import { setRequestLocale } from "next-intl/server";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  // Enable static rendering for next-intl server components on this page
  setRequestLocale(locale);

  return (
    <main>
      <Slider />
      <FeaturesBar />
      <PromoBanners />
      <ProductShowcase />
      <CategoriesSection />
      <SpecialOffersSection />
      <SoundCollection />
      <BestSellersSection />
    </main>
  );
}
