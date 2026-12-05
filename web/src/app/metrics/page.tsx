import { RequireAuth } from "@/components/RequireAuth";
import { MetricCard } from "@/components/MetricCard";
import { getSessionUser, hasScope } from "@/lib/auth";
import { getAllSlots, getSlotsMeta } from "@/lib/metric-slots";
import { getProduct } from "@/lib/registry";

export const dynamic = "force-dynamic";

export default async function MetricsPage() {
  const user = await getSessionUser();
  const allowed = hasScope(user, "portfolio.view") || hasScope(user, "product.view:*");
  const all = getAllSlots();
  const meta = getSlotsMeta();

  return (
    <RequireAuth allowed={allowed}>
      <section className="hero">
        <h1>کاتالوگ متریک</h1>
        <p>
          تعریف‌های draft با provenance. هیچ متریکی تا اتصال منبع و تأیید denominator قابل محاسبه
          نیست؛ مقدار صفر جعلی نمایش داده نمی‌شود.
        </p>
      </section>

      <section className="panel">
        <h2>نسخهٔ کاتالوگ</h2>
        <p className="lede">
          catalog_version: {meta.catalog_version} · به‌روزرسانی:{" "}
          {new Date(meta.updated_at).toLocaleDateString("fa-IR")}
        </p>
      </section>

      {(["alma", "arte-service", "restaurant-erp"] as const).map((productId) => {
        const product = getProduct(productId);
        const slots = all.filter((s) => s.product_id === productId);
        return (
          <section key={productId} className="panel">
            <h2>{product?.display_name ?? productId}</h2>
            <p className="lede">{slots.length} slot تعریف‌شده</p>
            <div className="metric-grid">
              {slots.map((slot) => (
                <MetricCard key={slot.metric_id} slot={slot} />
              ))}
            </div>
          </section>
        );
      })}
    </RequireAuth>
  );
}
