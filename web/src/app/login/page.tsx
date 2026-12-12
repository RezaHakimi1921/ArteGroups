import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  issueSessionCookieValue,
  readSessionSecret,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { hasOwnerPassword, loginConfigured, verifyLoginSecret } from "@/lib/owner-auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const configured = loginConfigured();
  const sessionSecretConfigured = Boolean(readSessionSecret());
  const passwordMode = hasOwnerPassword();

  async function loginAction(formData: FormData) {
    "use server";
    const provided = String(formData.get("secret") ?? "");

    if (!loginConfigured()) {
      redirect("/login?error=not_configured");
    }
    if (!readSessionSecret()) {
      redirect("/login?error=secret_missing");
    }
    if (!verifyLoginSecret(provided)) {
      redirect("/login?error=invalid");
    }

    const jar = await cookies();
    jar.set(
      SESSION_COOKIE,
      issueSessionCookieValue({
        id: "portfolio-owner",
        display_name: "مالک پرتفوی",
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
        {passwordMode
          ? "با رمز حساب کاربری وارد شوید. Session با امضای سروری صادر می‌شود."
          : "هنوز رمز حساب تنظیم نشده؛ از توکن bootstrap موقت استفاده کنید، سپس از «حساب کاربری» رمز دائمی بگذارید."}
      </p>

      {!configured || !sessionSecretConfigured ? (
        <div className="callout">
          برای ورود لازم است: {passwordMode ? "رمز حساب" : <code>ADMIN_BOOTSTRAP_TOKEN</code>} و{" "}
          <code>SESSION_SECRET</code> (حداقل ۳۲ کاراکتر). مقدارها را فقط در{" "}
          <code>deploy/.env</code> بگذارید. برای UI محلی بدون session می‌توانید{" "}
          <code>AUTH_DEV_BYPASS=true</code> بگذارید (در production نادیده گرفته می‌شود).
        </div>
      ) : (
        <form action={loginAction} className="stack">
          <label className="stack">
            <span className="muted">{passwordMode ? "رمز ورود" : "توکن bootstrap موقت"}</span>
            <input
              type="password"
              name="secret"
              required
              autoComplete="current-password"
              className="field-input"
            />
          </label>
          <button className="btn btn-primary" type="submit">
            ورود
          </button>
        </form>
      )}

      {params.error === "invalid" && (
        <p className="pill pill--unknown">{passwordMode ? "رمز نامعتبر است." : "توکن نامعتبر است."}</p>
      )}
      {params.error === "not_configured" && (
        <p className="pill pill--unknown">ورود پیکربندی نشده است.</p>
      )}
      {params.error === "secret_missing" && (
        <p className="pill pill--unknown">
          SESSION_SECRET تنظیم نشده یا خیلی کوتاه است؛ session امضاشده صادر نمی‌شود.
        </p>
      )}
    </section>
  );
}
