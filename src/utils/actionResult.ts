import type { ApiErrorBody } from "@/types/api";

// Error codes surfaced by feature actions, mapped to `errors` message keys.
export const ERROR_MESSAGE_KEYS: Record<string, string> = {
  PRODUCTS_FETCH_FAILED: "fetchProducts",
  PRODUCT_FETCH_FAILED: "fetchProducts",
  PRODUCT_NOT_FOUND: "productNotFound",
  PRODUCT_SAVE_FAILED: "productSaveFailed",
  PRODUCT_DELETE_FAILED: "productDeleteFailed",
  PRODUCT_IN_USE: "productInUse",
  USERS_FETCH_FAILED: "usersFetchFailed",
  USER_SAVE_FAILED: "userSaveFailed",
  USER_DELETE_FAILED: "userDeleteFailed",
  USER_CONFLICT: "userConflict",
  USER_SELF_ACTION: "userSelfAction",
  CATEGORIES_FETCH_FAILED: "fetchCategories",
  BANNERS_FETCH_FAILED: "fetchBanners",
  OTP_NOT_FOUND: "otpNotFound",
  OTP_EXPIRED: "otpExpired",
  OTP_INVALID: "otpInvalid",
  OTP_MAX_ATTEMPTS: "otpMaxAttempts",
  OTP_RATE_LIMITED: "otpRateLimited",
  OTP_MISSING: "otpMissing",
  OTP_FAILED: "otpFailed",
  INVALID_IDENTIFIER: "invalidIdentifier",
  INVALID_CART_ITEM: "cartItemInvalid",
  CART_SAVE_FAILED: "cartSaveFailed",
  CART_REMOVE_FAILED: "cartRemoveFailed",
  CART_FETCH_FAILED: "cartFetchFailed",
  CART_INVALID: "cartInvalid",
  CART_EMPTY: "cartEmpty",
  CART_CHANGED: "cartChanged",
  PRODUCT_OUT_OF_STOCK: "productOutOfStock",
  USER_NOT_FOUND: "userNotFound",
  USER_FETCH_FAILED: "userFetchFailed",
  USER_UPDATE_FAILED: "userUpdateFailed",
  PROFILE_INVALID: "profileInvalid",
  AUTH_REQUIRED: "authRequired",
  UNAUTHORIZED: "authRequired",
  ADDRESS_INVALID: "addressInvalid",
  ADDRESS_REQUIRED: "addressRequired",
  ADDRESS_NOT_FOUND: "addressNotFound",
  ADDRESS_SAVE_FAILED: "addressSaveFailed",
  PAYMENT_REQUIRED: "paymentRequired",
  PAYMENT_FETCH_FAILED: "paymentFetchFailed",
  PAYMENT_REQUEST_FAILED: "paymentRequestFailed",
  CREATE_ORDER_FAILED: "orderCreateFailed",
  ORDER_FETCH_FAILED: "orderFetchFailed",
  ORDER_NOT_FOUND: "orderNotFound",
  ORDER_DELETE_FAILED: "orderDeleteFailed",
  ORDER_UPDATE_FAILED: "orderUpdateFailed",
  REVIEWS_FETCH_FAILED: "reviewsFetchFailed",
  REVIEW_SAVE_FAILED: "reviewSaveFailed",
  REVIEW_ALREADY_EXISTS: "reviewAlreadyExists",
  REVIEW_INVALID: "reviewInvalid",
  REVIEW_SUMMARY_FAILED: "reviewSummaryFailed",
};

// Thrown inside the server layer by fetchInstance so actions can read the
// backend code/message; it never crosses the server-action boundary.
export class ApiError extends Error {
  readonly code: string | null;
  readonly backendMessage: string | null;
  readonly status: number;

  constructor(
    message: string,
    options: {
      code?: string | null;
      backendMessage?: string | null;
      status?: number;
    } = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.code = options.code ?? null;
    this.backendMessage = options.backendMessage ?? null;
    this.status = options.status ?? 500;
  }
}

// Actions return the same `{ data }` / `{ error }` envelope as the API so
// user-facing errors survive the server-action boundary (thrown messages are
// redacted in production).
export type ActionResult<T> =
  | { data: T }
  | { error: ApiErrorBody };
