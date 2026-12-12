import Link from "next/link";
import { RequireAuth } from "@/components/RequireAuth";
import { getSessionUser, hasScope } from "@/lib/auth";
import { formatJalaliDateTime } from "@/lib/jalali";
import { buildTodayAlerts, todayEmptyMessage } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const user = await getSessionUser();
  const allowed = hasScope(user, "portfolio.view") || hasScope(user, "product.view:*");
  const alerts = buildTodayAlerts();
  const empty = todayEmptyMessage(alerts);

  return (
    <RequireAuth allowed={allowed}>
      <section className="hero">
        <h1>امروز</h1>
        <p>
          صندوق کار read-only. فقط هشدار/وضعیت برگرفته از registry و کیفیت اتصال — بدون اقدام
          mutation و بدون عدد جعلی.
        </p>
      </section>

      <section className="panel">
        <h2>وضعیت صندوق</h2>
        <div className={`callout ${empty.kind === "blocked" ? "" : ""}`}>{empty.message}</div>
      </section>

      <section className="panel">
        <h2>هشدارها و وضعیت‌ها</h2>
        <p className="lede">
          اگر منبعی متصل نیست یا داده stale/partial/invalid است، empty state «همه‌چیز مرتب است»
          نشان داده نمی‌شود.
        </p>
        {alerts.length === 0 ? (
          <p className="muted">ردیفی برای نمایش نیست.</p>
        ) : (
          <div className="alert-list">
            {alerts.map((alert) => (
              <article
                key={alert.id}
                className={`alert-item alert-item--${alert.severity === "critical" ? "critical" : "warn"}`}
              >
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "1rem" }}>{alert.title}</h3>
                <p style={{ margin: 0 }}>{alert.detail}</p>
                <p className="muted" style={{ margin: "0.5rem 0 0", fontSize: "0.82rem" }}>
                  مشاهده: {formatJalaliDateTime(alert.observed_at)}
                  {alert.product_id ? (
                    <>
                      {" "}
                      ·{" "}
                      <Link href={`/products/${alert.product_id}`}>مشاهدهٔ محصول</Link>
                    </>
                  ) : null}
                  {" · "}
                  اقدام‌پذیر: {alert.actionable ? "بله" : "خیر (read-only)"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </RequireAuth>
  );
}
