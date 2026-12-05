import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { encodeSession, SESSION_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const bootstrapConfigured = Boolean(process.env.ADMIN_BOOTSTRAP_TOKEN);

  async function loginAction(formData: FormData) {
    "use server";
    const expected = process.env.ADMIN_BOOTSTRAP_TOKEN;
    const provided = String(formData.get("token") ?? "");

    if (!expected) {
      redirect("/login?error=not_configured");
    }
    if (provided !== expected) {
      redirect("/login?error=invalid");
    }

    const jar = await cookies();
    jar.set(
      SESSION_COOKIE,
      encodeSession({
        id: "bootstrap-owner",
        display_name: "مالک (bootstrap)",
        roles: ["portfolio.owner"],
        scopes: ["portfolio.view", "product.view:*", "metric.view_sensitive:*"],
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 12,
      },
    );
    redirect("/");
  }

  return (
    <section className="login-box panel">
      <h1 style={{ margin: 0, fontSize: "1.35rem" }}>ورود مدیریتی</h1>
      <p className="lede" style={{ margin: 0 }}>
        SSO نهایی هنوز تصمیم‌گیری نشده است. این صفحه فقط bootstrap موقت با توکن سروری است و
        جایگزین احراز هویت تولید نیست.
      </p>

      {!bootstrapConfigured ? (
        <div className="callout">
          <code>ADMIN_BOOTSTRAP_TOKEN</code> روی سرور تنظیم نشده. برای توسعه می‌توانید{" "}
          <code>AUTH_DEV_BYPASS=true</code> بگذارید.
        </div>
      ) : (
        <form action={loginAction} className="stack">
          <label className="stack">
            <span className="muted">توکن bootstrap</span>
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
    </section>
  );
}
