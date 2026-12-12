import registryJson from "../../data/products.json";
import type { ProductRecord, ProductRegistry } from "./types";

const registry = registryJson as ProductRegistry;

/** محصولات قابل نمایش در پنل زنده — فعلاً فقط Arte Service */
export const PHASE1_PRODUCT_IDS = ["arte-service"] as const;

export function getRegistry(): ProductRegistry {
  return registry;
}

export function listPhase1Products(): ProductRecord[] {
  return registry.products.filter((p) =>
    (PHASE1_PRODUCT_IDS as readonly string[]).includes(p.product_id),
  );
}

export function getProduct(productId: string): ProductRecord | undefined {
  return listPhase1Products().find((p) => p.product_id === productId);
}

export function connectionLabel(status: ProductRecord["connection"]): string {
  switch (status) {
    case "not_configured":
      return "اتصال پیکربندی نشده";
    case "testing":
      return "در حال آزمایش";
    case "active":
      return "فعال";
    case "degraded":
      return "خراب/ناقص";
    case "disabled":
      return "غیرفعال";
    default:
      return status;
  }
}

export function dataStatusLabel(status: ProductRecord["data_status"]): string {
  switch (status) {
    case "unknown":
      return "نامعلوم";
    case "fresh":
      return "تازه";
    case "stale":
      return "کهنه";
    case "partial":
      return "ناقص";
    case "invalid":
      return "نامعتبر";
    default:
      return status;
  }
}

export function lifecycleLabel(status: ProductRecord["lifecycle"]): string {
  switch (status) {
    case "discovery":
      return "کشف";
    case "active":
      return "فعال";
    case "maintenance":
      return "نگهداری";
    case "retired":
      return "بازنشسته";
    default:
      return status;
  }
}
