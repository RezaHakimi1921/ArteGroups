import Link from "next/link";
import { MetricCard } from "@/components/MetricCard";
import { formatJalaliDateTime } from "@/lib/jalali";
import {
  connectionLabel,
  dataStatusLabel,
  lifecycleLabel,
} from "@/lib/registry";
import { workStatusLabel } from "@/lib/product-plans";
import type { MetricSlot, ProductPlan, ProductRecord } from "@/lib/types";

export function ProductDashboardShell({
  product,
  slots,
  plan,
  syncedAt,
}: {
  product: ProductRecord;
  slots: MetricSlot[];
  plan: ProductPlan | null;
  syncedAt?: string | null;
}) {
  const availableCount = slots.filter((s) => s.state === "available").length;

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
          {syncedAt ? (
            <span className="pill pill--muted">sync: {formatJalaliDateTime(syncedAt)}</span>
          ) : null}
        </div>
      </section>

      <section className="panel">
        <h2>شاخص‌های کلیدی</h2>
        <p className="lede">
          {availableCount > 0
            ? `${availableCount} شاخص با دادهٔ زنده.`
            : "هنوز دادهٔ زنده‌ای نیست؛ اتصال پایش را در سیستم بررسی کنید."}
        </p>
        <div className="metric-grid">
          {slots.map((slot) => (
            <MetricCard key={slot.metric_id} slot={slot} />
          ))}
        </div>
      </section>

      {plan ? (
        <section className="panel">
          <h2>جهت‌گیری</h2>
          <p className="lede">{plan.north_star}</p>
          <p className="muted" style={{ margin: 0 }}>
            تمرکز فعلی: {plan.current_focus}
          </p>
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

      {plan && plan.in_progress.length > 0 ? (
        <section className="panel">
          <h2>پیشرفت جاری</h2>
          <div className="alert-list">
            {plan.in_progress.map((item) => (
              <article
                key={item.id}
                className={`alert-item ${item.blocks_panel ? "alert-item--warn" : ""}`}
              >
                <div className="pill-row" style={{ marginBottom: "0.35rem" }}>
                  <span className="pill pill--muted">{workStatusLabel(item.status)}</span>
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
      ) : null}

      {plan && plan.upcoming.length > 0 ? (
        <section className="panel">
          <h2>کارهای آینده</h2>
          <div className="alert-list">
            {plan.upcoming.map((item) => (
              <article key={item.id} className="alert-item">
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "1rem" }}>{item.title}</h3>
                <p style={{ margin: 0 }}>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
