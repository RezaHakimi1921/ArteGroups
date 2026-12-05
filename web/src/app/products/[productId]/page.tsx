import { notFound } from "next/navigation";
import { ProductDashboardShell } from "@/components/ProductDashboardShell";
import { RequireAuth } from "@/components/RequireAuth";
import { getSessionUser, hasScope } from "@/lib/auth";
import { getSlotsForProduct } from "@/lib/metric-slots";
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
  const slots = getSlotsForProduct(productId);

  return (
    <RequireAuth
      allowed={allowed}
      message="مشاهدهٔ داشبورد این محصول نیازمند مجوز سمت سرور است."
    >
      <ProductDashboardShell product={product} slots={slots} />
    </RequireAuth>
  );
}
