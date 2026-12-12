import { RequireAuth } from "@/components/RequireAuth";
import { getSessionUser, hasScope } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function BusinessPage() {
  const user = await getSessionUser();
  const allowed = hasScope(user, "portfolio.view") || hasScope(user, "metric.view_sensitive:*");

  return (
    <RequireAuth
      allowed={allowed}
      message="بخش کسب‌وکار و هزینه نیازمند مجوز است و تا اتصال billing واقعی خالی می‌ماند."
    >
      <section className="hero">
        <h1>کسب‌وکار و هزینه</h1>
        <p>
          فقط درآمد/هزینه‌هایی که منبع حقیقت و مجوزشان معلوم است. در این PR هیچ عدد مالی
          portfolio ساخته نمی‌شود.
        </p>
      </section>

      <section className="panel">
        <h2>وضعیت</h2>
        <div className="callout">
          منبع billing مشترک و reconciliation حسابداری هنوز تأیید نشده است. این صفحه عمداً{" "}
          <strong>not_connected</strong> است و مقدار صفر جعلی نشان نمی‌دهد.
        </div>
        <ul className="muted">
          <li>درآمد کل چندمحصولی: not_connected</li>
          <li>هزینهٔ زیرساخت/AI: not_connected</li>
          <li>کیف پول / شارژ دستی: خارج از scope (mutation ممنوع)</li>
        </ul>
      </section>
    </RequireAuth>
  );
}
