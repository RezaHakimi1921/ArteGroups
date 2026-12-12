import slotsJson from "../../data/metric-slots.json";
import type { MetricCategory, MetricSlot, MetricState } from "./types";

type SlotsFile = {
  updated_at: string;
  catalog_version: number;
  categories: MetricCategory[];
  products: Record<string, MetricSlot[]>;
};

const slots = slotsJson as SlotsFile;

export const CATEGORY_ORDER: MetricCategory[] = [
  "size",
  "money",
  "funnel",
  "cost",
  "quality",
  "version",
];

export function categoryLabel(category: MetricCategory): string {
  switch (category) {
    case "size":
      return "اندازه";
    case "money":
      return "پول";
    case "funnel":
      return "قیف";
    case "cost":
      return "مصرف / هزینه";
    case "quality":
      return "کیفیت";
    case "version":
      return "نسخه";
    default:
      return category;
  }
}

export function metricStateLabel(state: MetricState): string {
  switch (state) {
    case "available":
      return "موجود";
    case "not_supported":
      return "پشتیبانی نمی‌شود";
    case "not_connected":
      return "متصل نیست";
    case "no_data":
      return "بدون داده";
    case "stale":
      return "کهنه";
    case "partial":
      return "ناقص";
    case "invalid":
      return "نامعتبر";
    case "unauthorized":
      return "بدون مجوز";
    default:
      return state;
  }
}

export function getSlotsForProduct(productId: string): MetricSlot[] {
  return slots.products[productId] ?? [];
}

export function getAllSlots(): Array<MetricSlot & { product_id: string }> {
  return Object.entries(slots.products).flatMap(([product_id, list]) =>
    list.map((m) => ({ ...m, product_id })),
  );
}

export function groupSlotsByCategory(
  list: MetricSlot[],
): Array<{ category: MetricCategory; label: string; metrics: MetricSlot[] }> {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: categoryLabel(category),
    metrics: list.filter((m) => m.category === category),
  })).filter((g) => g.metrics.length > 0);
}

export function getSlotsMeta() {
  return {
    updated_at: slots.updated_at,
    catalog_version: slots.catalog_version,
  };
}

/** Never coerce missing/non-available into zero for display. */
export function displayMetricValue(slot: MetricSlot): string {
  if (slot.state !== "available") {
    return metricStateLabel(slot.state);
  }
  if (slot.value === null || slot.value === undefined) {
    return "بدون داده";
  }
  if (typeof slot.value === "number") {
    return slot.unit === "money"
      ? `${slot.value.toLocaleString("fa-IR")} تومان`
      : slot.value.toLocaleString("fa-IR");
  }
  if (slot.unit === "money") {
    return `${slot.value} تومان`;
  }
  return String(slot.value);
}
