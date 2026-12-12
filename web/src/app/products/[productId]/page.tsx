import { notFound } from "next/navigation";
import { ProductDashboardShell } from "@/components/ProductDashboardShell";
import { RequireAuth } from "@/components/RequireAuth";
import { getSessionUser, hasScope } from "@/lib/auth";
import { loadArteServiceLiveSlots } from "@/lib/arte-service-monitoring";
import { getSlotsForProduct } from "@/lib/metric-slots";
import { getProductPlan } from "@/lib/product-plans";
import { getProduct } from "@/lib/registry";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ productId: string }> };

export default async function ProductPage({ params }: Params) {
  const { productId } = await params;
  const product = getProduct(productId);
  if (!product) notFound();

  const user = await getSessionUser();
  const allowed =
    hasScope(user, `product.view:${productId}`) || hasScope(user, "product.view:*");
  let slots = getSlotsForProduct(productId);
  let liveProduct = product;
  let syncedAt: string | null = null;
  const plan = getProductPlan(productId);

  if (productId === "arte-service") {
    const live = await loadArteServiceLiveSlots(slots);
    slots = live.slots;
    liveProduct = { ...product, ...live.productPatch };
    syncedAt = live.generatedAt;
  }

  return (
    <RequireAuth
      allowed={allowed}
      message="مشاهدهٔ داشبورد این محصول نیازمند مجوز سمت سرور است."
    >
      <ProductDashboardShell
        product={liveProduct}
        slots={slots}
        plan={plan}
        syncedAt={syncedAt}
      />
    </RequireAuth>
  );
}
