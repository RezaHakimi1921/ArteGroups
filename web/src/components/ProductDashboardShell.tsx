import Link from "next/link";
import { MetricCard } from "@/components/MetricCard";
import {
  connectionLabel,
  dataStatusLabel,
  lifecycleLabel,
} from "@/lib/registry";
import { groupSlotsByCategory } from "@/lib/metric-slots";
import { workStatusLabel } from "@/lib/product-plans";
import type { MetricSlot, ProductPlan, ProductRecord } from "@/lib/types";

export function ProductDashboardShell({
  product,
  slots,
  plan,
}: {
  product: ProductRecord;
  slots: MetricSlot[];
  plan: ProductPlan | null;
}) {
  const groups = groupSlotsByCategory(slots);

  return (
    <div className="stack">
      <section className="hero" style={{ paddingTop: 0 }}>
        <p className="muted" style={{ margin: 0 }}>
          <Link href="/products">محصولات</Link> / {product.display_name}
        </p>
        <h1 style={{ maxWidth: "none" }}>{product.display_name}</h1>
        <p>{product.dashboard_focus}</p>
        <div className="pill-row">
          <span className="pill pill--muted">چرخه: {lifecycleLabel(product.lifecycle)}</span>
          <span className="pill pill--unknown">
            اتصال: {connectionLabel(product.connection)}
          </span>
          <span className="pill pill--unknown">
            داده: {dataStatusLabel(product.data_status)}
          </span>
        </div>
      </section>

      {plan ? (
        <section className="panel">
          <h2>جهت‌گیری محصول</h2>
          <p className="lede">{plan.north_star}</p>
          <dl className="metric-meta">
            <div>
              <dt>مخاطب</dt>
              <dd>{plan.audience}</dd>
            </div>
            <div>
              <dt>تمرکز فعلی</dt>
              <dd>{plan.current_focus}</dd>
            </div>
          </dl>
          <div className="alert-list" style={{ marginTop: "1rem" }}>
            {plan.direction.map((item) => (
              <article key={item.id} className="alert-item">
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "1rem" }}>{item.title}</h3>
                <p style={{ margin: 0 }}>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="panel">
        <h2>وضعیت اتصال مالی / پایش</h2>
        <p className="lede">
          last_successful_sync_at و source_version تا اتصال واقعی <strong>ناموجود</strong>{" "}
          هستند. نبود اتصال به‌معنی صفر فعالیت نیست.
        </p>
        <p className="muted" style={{ margin: 0 }}>
          {product.notes}
        </p>
      </section>

      <section className="panel">
        <h2>مالی و مصرف</h2>
        <p className="lede">
          شاخص‌های فروش و مصرف محصول. مقدار فقط پس از اتصال API پایش پر می‌شود.
        </p>
      </section>

      {groups.map((group) => (
        <section key={group.category} className="panel">
          <h2>{group.label}</h2>
          <p className="lede">
            دسته‌بندی مشترک پنل. فقط slotهای تعریف‌شده برای این محصول دیده می‌شوند.
          </p>
          <div className="metric-grid">
            {group.metrics.map((slot) => (
              <MetricCard key={slot.metric_id} slot={slot} />
            ))}
          </div>
        </section>
      ))}

      {plan ? (
        <>
          <section className="panel">
            <h2>پیشرفت جاری</h2>
            <p className="lede">کارهایی که الان برای این محصول در جریان یا برنامه‌ریزی شده‌اند.</p>
            <div className="alert-list">
              {plan.in_progress.map((item) => (
                <article
                  key={item.id}
                  className={`alert-item ${item.blocks_panel ? "alert-item--warn" : ""}`}
                >
                  <div className="pill-row" style={{ marginBottom: "0.35rem" }}>
                    <span className="pill pill--muted">{workStatusLabel(item.status)}</span>
                    <span className="pill pill--unknown">{item.owner}</span>
                    {item.blocks_panel ? (
                      <span className="pill pill--unknown">مسدودکنندهٔ عدد پنل</span>
                    ) : null}
                  </div>
                  <h3 style={{ margin: "0 0 0.35rem", fontSize: "1rem" }}>{item.title}</h3>
                  <p style={{ margin: 0 }}>{item.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2>کارهای آینده</h2>
            <p className="lede">بک‌لاگ جهت‌دار — هنوز شروع نشده؛ اولویت با تأیید مالک جلو می‌رود.</p>
            <div className="alert-list">
              {plan.upcoming.map((item) => (
                <article key={item.id} className="alert-item">
                  <h3 style={{ margin: "0 0 0.35rem", fontSize: "1rem" }}>{item.title}</h3>
                  <p style={{ margin: 0 }}>{item.detail}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
