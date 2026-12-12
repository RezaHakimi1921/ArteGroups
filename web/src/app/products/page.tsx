import Link from "next/link";
import { RequireAuth } from "@/components/RequireAuth";
import { getSessionUser, hasScope } from "@/lib/auth";
import {
  connectionLabel,
  dataStatusLabel,
  getRegistry,
  lifecycleLabel,
  listPhase1Products,
} from "@/lib/registry";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const user = await getSessionUser();
  const allowed = hasScope(user, "portfolio.view") || hasScope(user, "product.view:*");
  const products = listPhase1Products();
  const registry = getRegistry();

  return (
    <RequireAuth allowed={allowed}>
      <section className="hero">
        <h1>محصولات</h1>
        <p>
          سبد فاز اول دقیقاً سه محصول است. هر محصول dashboard مستقل با قالب مشترک دارد؛ معنای
          متریک‌ها محصولی می‌ماند.
        </p>
      </section>

      <section className="panel">
        <h2>Registry فاز اول</h2>
        <p className="lede">
          نسخه: {registry.registry_version}
          {registry.scope_note ? ` · ${registry.scope_note}` : ""}
        </p>
        <div className="product-list">
          {products.map((p) => (
            <Link key={p.product_id} href={`/products/${p.product_id}`} className="product-row">
              <div>
                <h3>{p.display_name}</h3>
                <p>{p.dashboard_focus}</p>
              </div>
              <div className="meta">
                <span className="pill pill--muted">چرخه: {lifecycleLabel(p.lifecycle)}</span>
                <span className="pill pill--unknown">اتصال: {connectionLabel(p.connection)}</span>
              </div>
              <div className="meta">
                <span className="pill pill--unknown">داده: {dataStatusLabel(p.data_status)}</span>
                <span className="muted">{p.product_id}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </RequireAuth>
  );
}
