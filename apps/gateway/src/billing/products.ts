import type { Entitlement } from './accounts';

/** Seconds one top-up buys (100 voice minutes). */
export const TOPUP_SECONDS = 100 * 60;

export type ProductKind =
  | { kind: 'subscription'; plan: Entitlement['plan']; founding: boolean }
  | { kind: 'topup'; seconds: number };

const PLUS: ProductKind = { kind: 'subscription', plan: 'plus', founding: false };
const PLUS_FOUNDING: ProductKind = { kind: 'subscription', plan: 'plus', founding: true };
const PRO: ProductKind = { kind: 'subscription', plan: 'pro', founding: false };
const TOPUP: ProductKind = { kind: 'topup', seconds: TOPUP_SECONDS };

/**
 * Every store product Twring sells (the product sheet, Task 6.1). App Store ids are the store ids;
 * RevenueCat reports Play subscriptions as `<subscription>:<base plan>` and Play one-time products
 * by their plain id.
 */
const PRODUCTS: ReadonlyMap<string, ProductKind> = new Map<string, ProductKind>([
  // App Store
  ['twring_plus_monthly', PLUS],
  ['twring_plus_founding_monthly', PLUS_FOUNDING],
  ['twring_pro_monthly', PRO],
  ['twring_topup_minutes', TOPUP],
  // App Store, Twring Staging: Apple product ids are unique across the whole developer account,
  // so the staging app sells the same products under `_stg` ids (its own RevenueCat project).
  ['twring_plus_monthly_stg', PLUS],
  ['twring_plus_founding_monthly_stg', PLUS_FOUNDING],
  ['twring_pro_monthly_stg', PRO],
  ['twring_topup_minutes_stg', TOPUP],
  // Google Play (the top-up shares the App Store id)
  ['twring_plus:monthly', PLUS],
  ['twring_plus:founding-monthly', PLUS_FOUNDING],
  ['twring_pro:monthly', PRO],
]);

/** What a store product id sells; undefined for anything Twring does not sell. */
export function productFor(productId: string): ProductKind | undefined {
  return PRODUCTS.get(productId);
}
