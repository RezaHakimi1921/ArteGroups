import type { ProductPlan } from "./types";
import arteServicePlan from "../../data/product-plans/arte-service.json";

const plans: Record<string, ProductPlan> = {
  "arte-service": arteServicePlan as ProductPlan,
};

export function getProductPlan(productId: string): ProductPlan | null {
  return plans[productId] ?? null;
}

export function workStatusLabel(status: string): string {
  switch (status) {
    case "planned":
      return "برنامه‌ریزی";
    case "in_progress":
      return "در حال انجام";
    case "blocked":
      return "مسدود";
    case "done":
      return "انجام‌شده";
    default:
      return status;
  }
}
