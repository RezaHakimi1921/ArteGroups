import { RequireAuth } from "@/components/RequireAuth";
import { getSessionUser, hasScope } from "@/lib/auth";
import { listPhase1Products } from "@/lib/registry";
import { connectionLabel, dataStatusLabel } from "@/lib/registry";

export const dynamic = "force-dynamic";

export default async function SystemPage() {
  const user = await getSessionUser();
  const allowed = hasScope(user, "portfolio.view") || hasScope(user, "product.view:*");
  const products = listPhase1Products();

  return (
    <RequireAuth allowed={allowed}>
      <section className="hero">
        <h1>سیستم و دسترسی</h1>
        <p>
          وضعیت سرویس ArteGroups و اتصال محصول‌ها بر اساس registry. هیچ health زندهٔ ساختگی برای
          محصول‌های منبع تولید نمی‌شود.
        </p>
      </section>

      <section className="panel">
        <h2>ArteGroups (این پنل)</h2>
        <p className="lede">
          فرآیند اپ از روی استقرار فعلی شناخته می‌شود؛ این صفحه فقط metadata امن و وضعیت اتصال
          registry را نشان می‌دهد.
        </p>
        <div className="pill-row">
          <span className="pill pill--ok">service: arte-groups</span>
          <span className="pill pill--muted">
            auth: {process.env.AUTH_DEV_BYPASS === "true" ? "dev_bypass" : "default_deny"}
          </span>
          <span className="pill pill--muted">
            version: {process.env.APP_VERSION ?? "0.1.0"}
          </span>
        </div>
      </section>

      <section className="panel">
        <h2>اتصال محصولات</h2>
        <div className="product-list">
          {products.map((p) => (
            <div key={p.product_id} className="product-row">
              <div>
                <h3>{p.display_name}</h3>
                <p>{p.product_id}</p>
              </div>
              <div className="meta">
                <span className="pill pill--unknown">{connectionLabel(p.connection)}</span>
              </div>
              <div className="meta">
                <span className="pill pill--unknown">{dataStatusLabel(p.data_status)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>دسترسی و ممیزی</h2>
        <p className="lede">
          مدل نقش نهایی و SSO هنوز تصمیم‌گیری نشده‌اند. فعلاً session امضاشده + رمز مالک (یا
          bootstrap تا وقتی رمز تنظیم نشده) دارید؛ تغییر رمز از{" "}
          <a href="/account">حساب کاربری</a>. audit trail کامل production هنوز پیاده نشده است.
        </p>
        <div className="callout">
          Blocker برای دادهٔ واقعی: تأیید authentication provider / MFA و نقش‌های product-scoped.
        </div>
      </section>
    </RequireAuth>
  );
}
