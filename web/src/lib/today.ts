import { listPhase1Products } from "./registry";
import type { TodayAlert } from "./types";

/**
 * Read-only alerts derived from registry connection/data status only.
 * No synthetic "all clear" when sources are missing/stale.
 */
export function buildTodayAlerts(now = new Date()): TodayAlert[] {
  const observed_at = now.toISOString();
  const alerts: TodayAlert[] = [];

  for (const product of listPhase1Products()) {
    if (product.connection === "not_configured" || product.connection === "disabled") {
      alerts.push({
        id: `${product.product_id}:not-connected`,
        severity: "warn",
        product_id: product.product_id,
        title: `${product.display_name}: منبع به پنل مرکزی متصل نیست`,
        detail:
          "اتصال پیکربندی نشده است. این وضعیت به‌معنی صفر فعالیت یا سلامت محصول نیست؛ KPI عددی نمایش داده نمی‌شود.",
        source: "product-registry",
        observed_at,
        actionable: false,
      });
    }

    if (product.connection === "degraded") {
      alerts.push({
        id: `${product.product_id}:degraded`,
        severity: "critical",
        product_id: product.product_id,
        title: `${product.display_name}: اتصال degraded`,
        detail: "تا بهبود اتصال، دادهٔ کهنه به‌عنوان تازه نشان داده نمی‌شود.",
        source: "product-registry",
        observed_at,
        actionable: false,
      });
    }

    if (product.data_status === "stale" || product.data_status === "partial" || product.data_status === "invalid") {
      alerts.push({
        id: `${product.product_id}:data-${product.data_status}`,
        severity: product.data_status === "invalid" ? "critical" : "warn",
        product_id: product.product_id,
        title: `${product.display_name}: وضعیت داده ${product.data_status}`,
        detail: "مقدار ناموجود/ناقص با صفر یا موفقیت یکی گرفته نمی‌شود.",
        source: "product-registry",
        observed_at,
        actionable: false,
      });
    }
  }

  return alerts;
}

export function todayEmptyMessage(alerts: TodayAlert[]): {
  kind: "clear" | "blocked";
  message: string;
} {
  if (alerts.length === 0) {
    return {
      kind: "clear",
      message: "کار معوقی از منبع معتبر ثبت نشده و وضعیت اتصال شناخته‌شده سالم است.",
    };
  }
  return {
    kind: "blocked",
    message:
      "به‌خاطر نبود اتصال یا کیفیت داده، صندوق «امروز» نمی‌تواند وضعیت «همه‌چیز مرتب است» را اعلام کند.",
  };
}
