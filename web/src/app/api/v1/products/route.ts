import { NextResponse } from "next/server";
import { getSessionUser, hasScope } from "@/lib/auth";
import { getRegistry, listPhase1Products } from "@/lib/registry";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!hasScope(user, "portfolio.view") && !hasScope(user, "product.view:*")) {
    return NextResponse.json(
      {
        error: "unauthorized",
        message: "مشاهدهٔ سبد محصولات نیازمند مجوز portfolio.view است.",
      },
      { status: 401 },
    );
  }

  const registry = getRegistry();
  return NextResponse.json(
    {
      registry_version: registry.registry_version,
      updated_at: registry.updated_at,
      scope_note: registry.scope_note ?? null,
      products: listPhase1Products(),
      aggregation_policy:
        "فقط metricهای هم‌معنا و هم‌مخرج تجمیع می‌شوند؛ دادهٔ ناموجود صفر تلقی نمی‌شود.",
    },
    { status: 200 },
  );
}
