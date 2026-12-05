import { NextResponse } from "next/server";
import { getSessionUser, hasScope } from "@/lib/auth";
import { getSlotsForProduct } from "@/lib/metric-slots";
import { getProduct } from "@/lib/registry";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ productId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { productId } = await params;
  const user = await getSessionUser();
  const scoped =
    hasScope(user, `product.view:${productId}`) || hasScope(user, "product.view:*");

  if (!scoped) {
    return NextResponse.json(
      {
        error: "unauthorized",
        message: "دسترسی به داشبورد این محصول مجاز نیست.",
      },
      { status: 401 },
    );
  }

  const product = getProduct(productId);
  if (!product) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const slots = getSlotsForProduct(productId);
  return NextResponse.json(
    {
      product,
      metrics: slots,
      last_successful_sync_at: null,
      source_version: null,
      data_status: product.data_status,
      note:
        product.connection === "not_configured"
          ? "اتصال پیکربندی نشده — KPI صفر نمایش داده نمی‌شود."
          : null,
    },
    { status: 200 },
  );
}
