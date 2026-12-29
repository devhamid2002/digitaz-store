"use server";

import { fetchInstance } from "@/utils/fetchInstance";
import { toActionError } from "@/utils/actionError";
import { ApiError, type ActionResult } from "@/utils/actionResult";
import type {
  Product,
  ProductFilters,
  ProductsResponse,
} from "../types/product";
import { isProduct, isProductsResponse } from "../types/product.validator";

// Failures are returned (not thrown) so callers can show the backend or
// localized message without hitting the production error redaction.
export async function getProducts(
  filters: ProductFilters = {}
): Promise<ActionResult<ProductsResponse>> {
  try {
    const query = new URLSearchParams();

    if (filters.q) query.set("q", filters.q);
    if (filters.category) query.set("category", filters.category);
    if (filters.minPrice !== undefined) {
      query.set("minPrice", String(filters.minPrice));
    }
    if (filters.maxPrice !== undefined) {
      query.set("maxPrice", String(filters.maxPrice));
    }
    if (filters.inStock) query.set("inStock", "1");
    if (filters.onSale) query.set("onSale", "1");
    if (filters.featured) query.set("featured", "1");
    if (filters.sort) query.set("sort", filters.sort);
    if (filters.page) query.set("page", String(filters.page));
    if (filters.limit) query.set("limit", String(filters.limit));

    const search = query.toString();
    const data = await fetchInstance<ProductsResponse>(
      `/api/products${search ? `?${search}` : ""}`
    );

    if (!isProductsResponse(data)) {
      return toActionError(null, "PRODUCTS_FETCH_FAILED");
    }

    return { data };
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return toActionError(error, "PRODUCTS_FETCH_FAILED");
  }
}

// Not-found and unexpected failures are returned as errors so pages can render
// the not-found boundary instead of an empty page.
export async function getProductBySlug(
  slug: string
): Promise<ActionResult<Product>> {
  try {
    const data = await fetchInstance<Product>(`/api/products/${slug}`, {
      cache: "force-cache",
    });

    if (!isProduct(data)) {
      return toActionError(null, "PRODUCT_FETCH_FAILED");
    }

    return { data };
  } catch (error) {
    if (error instanceof ApiError && error.code === "PRODUCT_NOT_FOUND") {
      return toActionError(error, "PRODUCT_NOT_FOUND");
    }

    console.error(`Failed to fetch product ${slug}:`, error);
    return toActionError(error, "PRODUCT_FETCH_FAILED");
  }
}

// Same-category products are the primary relation; when a category has no
// siblings, fall back to products sharing the same brand. Failures render no
// related section instead of failing the product page.
export async function getRelatedProducts(
  product: Pick<Product, "id" | "category" | "brand">,
  limit = 4
): Promise<Product[]> {
  const categoryResult = await getProducts({
    category: product.category,
    limit: limit + 1,
  });

  const categoryRelated =
    "data" in categoryResult
      ? categoryResult.data.products
          .filter((item) => item.id !== product.id)
          .slice(0, limit)
      : [];

  if (categoryRelated.length > 0) return categoryRelated;

  const brand = product.brand.trim();
  if (!brand) return [];

  const catalogResult = await getProducts({ limit: 100 });
  if (!("data" in catalogResult)) return [];

  return catalogResult.data.products
    .filter(
      (item) => item.id !== product.id && item.brand.trim() === brand
    )
    .slice(0, limit);
}
