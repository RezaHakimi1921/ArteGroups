import Link from "next/link";
import { MetricCard } from "@/components/MetricCard";
import {
  connectionLabel,
  dataStatusLabel,
  lifecycleLabel,
} from "@/lib/registry";
import { groupSlotsByCategory } from "@/lib/metric-slots";
import type { MetricSlot, ProductRecord } from "@/lib/types";

export function ProductDashboardShell({
  product,
  slots,
}: {
  product: ProductRecord;
  slots: MetricSlot[];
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

      <section className="panel">
        <h2>وضعیت اتصال</h2>
        <p className="lede">
          last_successful_sync_at و source_version تا اتصال واقعی <strong>ناموجود</strong>{" "}
          هستند. نبود اتصال به‌معنی صفر فعالیت نیست.
        </p>
        <p className="muted" style={{ margin: 0 }}>
          {product.notes}
        </p>
      </section>

      {groups.map((group) => (
        <section key={group.category} className="panel">
          <h2>{group.label}</h2>
          <p className="lede">
            ترتیب دسته‌ها در همهٔ محصولات ثابت است. فقط slotهای تعریف‌شده برای این محصول دیده
            می‌شوند.
          </p>
          <div className="metric-grid">
            {group.metrics.map((slot) => (
              <MetricCard key={slot.metric_id} slot={slot} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
