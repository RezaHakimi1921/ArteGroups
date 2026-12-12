import type { ConnectionStatus, DataStatus, MetricSlot, ProductRecord } from "./types";

type MonitoringMetric = {
  id: string;
  label: string;
  value: number | null;
  unit: string;
  period: string;
  definition: string;
  updated_at?: string | null;
  currency?: string | null;
  state?: string | null;
};

type MonitoringSummary = {
  contract_version: number;
  product_id: string;
  calendar?: string;
  generated_at: string;
  timezone: string;
  health?: { status: string; message?: string | null };
  metrics: MonitoringMetric[];
};

const SLOT_TO_API: Record<string, string> = {
  "arte-service.users_total": "users_total",
  "arte-service.new_users_mtd": "new_users_mtd",
  "arte-service.branches_total": "branches_total",
  "arte-service.sms_charge_toman": "sms_charge_toman",
  "arte-service.package_purchases_count": "package_purchases_count",
  "arte-service.package_purchases_amount_toman": "package_purchases_amount_toman",
};

export type ArteServiceLiveBundle = {
  slots: MetricSlot[];
  productPatch: Pick<ProductRecord, "connection" | "data_status" | "notes">;
  generatedAt: string | null;
  error: string | null;
};

function formatValue(metric: MonitoringMetric): string | number | null {
  if (metric.value === null || metric.value === undefined) return null;
  if (metric.unit === "money") {
    return metric.value.toLocaleString("fa-IR");
  }
  return metric.value;
}

/** Server-only fetch of Arte Service monitoring summary. Never call from the browser. */
export async function loadArteServiceLiveSlots(
  baseSlots: MetricSlot[],
): Promise<ArteServiceLiveBundle> {
  const url =
    process.env.ARTE_SERVICE_MONITORING_URL?.trim() ||
    "https://service.artepersia.com/api/v1/monitoring/summary";
  const token = process.env.ARTE_SERVICE_MONITORING_TOKEN?.trim();

  if (!token) {
    return {
      slots: baseSlots,
      productPatch: {
        connection: "not_configured",
        data_status: "unknown",
        notes:
          "توکن پایش Arte Service در env پنل تنظیم نشده (ARTE_SERVICE_MONITORING_TOKEN).",
      },
      generatedAt: null,
      error: "missing_token",
    };
  }

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (res.status === 401 || res.status === 403) {
      return {
        slots: baseSlots.map((s) => ({ ...s, state: "unauthorized" as const, value: null })),
        productPatch: {
          connection: "degraded",
          data_status: "invalid",
          notes: `پایش Arte Service پاسخ ${res.status} داد — توکن یا IP allowlist را بررسی کنید.`,
        },
        generatedAt: null,
        error: `http_${res.status}`,
      };
    }

    if (!res.ok) {
      return {
        slots: baseSlots,
        productPatch: {
          connection: "degraded",
          data_status: "stale",
          notes: `پایش Arte Service در دسترس نیست (HTTP ${res.status}).`,
        },
        generatedAt: null,
        error: `http_${res.status}`,
      };
    }

    const body = (await res.json()) as MonitoringSummary;
    const byId = new Map(body.metrics.map((m) => [m.id, m]));

    const slots = baseSlots.map((slot) => {
      const apiId = SLOT_TO_API[slot.metric_id];
      if (!apiId) return slot;
      const m = byId.get(apiId);
      if (!m) {
        return { ...slot, state: "not_connected" as const, value: null, last_data_at: null };
      }
      if (m.state === "not_available" || m.value === null) {
        return {
          ...slot,
          state: "no_data" as const,
          value: null,
          last_data_at: m.updated_at ?? body.generated_at ?? null,
          source: `GET monitoring/summary → ${apiId}`,
        };
      }
      return {
        ...slot,
        state: "available" as const,
        value: formatValue(m),
        last_data_at: m.updated_at ?? body.generated_at ?? null,
        source: `GET monitoring/summary → ${apiId}`,
      };
    });

    const connection: ConnectionStatus =
      body.health?.status === "ok" ? "active" : "degraded";
    const data_status: DataStatus =
      body.health?.status === "ok" ? "fresh" : "partial";

    return {
      slots,
      productPatch: {
        connection,
        data_status,
        notes: `آخرین sync از Arte Service: ${body.generated_at} · تقویم ${body.calendar ?? "jalali"} · سلامت ${body.health?.status ?? "?"}`,
      },
      generatedAt: body.generated_at,
      error: null,
    };
  } catch {
    return {
      slots: baseSlots,
      productPatch: {
        connection: "degraded",
        data_status: "stale",
        notes: "خطا در تماس با API پایش Arte Service (شبکه/timeout).",
      },
      generatedAt: null,
      error: "fetch_failed",
    };
  }
}
