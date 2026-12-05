import { NextResponse } from "next/server";
import { getRegistry, listPhase1Products } from "@/lib/registry";
import { getSlotsMeta } from "@/lib/metric-slots";

export const dynamic = "force-dynamic";

export async function GET() {
  const registry = getRegistry();
  const slots = getSlotsMeta();
  return NextResponse.json(
    {
      ok: true,
      service: "arte-groups",
      version: process.env.APP_VERSION ?? "0.1.0",
      time: new Date().toISOString(),
      registry_version: registry.registry_version,
      products_registered: listPhase1Products().length,
      catalog_version: slots.catalog_version,
      auth_mode: process.env.AUTH_DEV_BYPASS === "true" ? "dev_bypass" : "default_deny",
      notes: [
        "Phase-1 scope is exactly Alma, Arte Service, Restaurant ERP.",
        "No product connectors are active; missing data is never coerced to zero.",
      ],
    },
    { status: 200 },
  );
}
