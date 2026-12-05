import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  issueSessionCookieValue,
  readSessionSecret,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const bootstrapConfigured = Boolean(process.env.ADMIN_BOOTSTRAP_TOKEN);
  const sessionSecretConfigured = Boolean(readSessionSecret());

  async function loginAction(formData: FormData) {
    "use server";
    const expected = process.env.ADMIN_BOOTSTRAP_TOKEN;
    const provided = String(formData.get("token") ?? "");

    if (!expected) {
      redirect("/login?error=not_configured");
    }
    if (!readSessionSecret()) {
      redirect("/login?error=secret_missing");
    }
    if (provided !== expected) {
      redirect("/login?error=invalid");
    }

    const jar = await cookies();
    jar.set(
      SESSION_COOKIE,
      issueSessionCookieValue({
        id: "bootstrap-owner",
        display_name: "مالک (bootstrap موقت)",
        roles: ["portfolio.owner"],
        scopes: ["portfolio.view", "product.view:*", "metric.view_sensitive:*"],
      }),
      sessionCookieOptions(),
    );
    redirect("/today");
  }

  return (
    <section className="login-box panel">
      <h1 style={{ margin: 0, fontSize: "1.35rem" }}>ورود مدیریتی</h1>
      <p className="lede" style={{ margin: 0 }}>
        این ورود فقط bootstrap موقت است و SSO نهایی نیست. Session با امضای سروری صادر می‌شود؛ کلاینت
        نمی‌تواند scopes را جعل کند.
      </p>

      {!bootstrapConfigured || !sessionSecretConfigured ? (
        <div className="callout">
          برای ورود موقت هر دو مورد لازم است: <code>ADMIN_BOOTSTRAP_TOKEN</code> و{" "}
          <code>SESSION_SECRET</code> (حداقل ۳۲ کاراکتر تصادفی). مقدارها را فقط در{" "}
          <code>deploy/.env</code> بگذارید و در چت/کد commit نکنید. برای UI محلی بدون session می‌توانید{" "}
          <code>AUTH_DEV_BYPASS=true</code> بگذارید (در production نادیده گرفته می‌شود).
        </div>
      ) : (
        <form action={loginAction} className="stack">
          <label className="stack">
            <span className="muted">توکن bootstrap موقت</span>
            <input
              type="password"
              name="token"
              required
              autoComplete="current-password"
              style={{
                padding: "0.7rem 0.85rem",
                borderRadius: 10,
                border: "1px solid var(--line)",
                background: "rgba(0,0,0,0.25)",
                color: "var(--ink)",
                font: "inherit",
              }}
            />
          </label>
          <button className="btn btn-primary" type="submit">
            ورود موقت
          </button>
        </form>
      )}

      {params.error === "invalid" && (
        <p className="pill pill--unknown">توکن نامعتبر است.</p>
      )}
      {params.error === "not_configured" && (
        <p className="pill pill--unknown">ورود bootstrap پیکربندی نشده است.</p>
      )}
      {params.error === "secret_missing" && (
        <p className="pill pill--unknown">
          SESSION_SECRET تنظیم نشده یا خیلی کوتاه است؛ session امضاشده صادر نمی‌شود.
        </p>
      )}
    </section>
  );
}
