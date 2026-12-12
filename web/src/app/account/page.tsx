import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireSession, SESSION_COOKIE } from "@/lib/auth";
import {
  hasOwnerPassword,
  setOwnerPassword,
  verifyLoginSecret,
} from "@/lib/owner-auth";

export const dynamic = "force-dynamic";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const session = await requireSession();
  if (!session) {
    redirect("/login");
  }

  const params = await searchParams;
  const passwordSet = hasOwnerPassword();

  async function changePasswordAction(formData: FormData) {
    "use server";
    const current = String(formData.get("current") ?? "");
    const next = String(formData.get("next") ?? "");
    const confirm = String(formData.get("confirm") ?? "");

    if (next.length < 8) {
      redirect("/account?error=too_short");
    }
    if (next !== confirm) {
      redirect("/account?error=mismatch");
    }
    if (!verifyLoginSecret(current)) {
      redirect("/account?error=bad_current");
    }
    try {
      setOwnerPassword(next);
    } catch {
      redirect("/account?error=write_failed");
    }
    redirect("/account?ok=1");
  }

  async function logoutAction() {
    "use server";
    const jar = await cookies();
    jar.delete(SESSION_COOKIE);
    redirect("/login");
  }

  return (
    <section className="stack page-account">
      <div className="stack" style={{ gap: "0.35rem" }}>
        <p className="eyebrow">حساب کاربری</p>
        <h1 className="page-title" style={{ margin: 0 }}>
          پروفایل مالک
        </h1>
        <p className="lede" style={{ margin: 0 }}>
          {session.display_name} · نقش‌ها: {session.roles.join("، ")}
        </p>
      </div>

      <div className="panel stack account-panel">
        <h2 style={{ margin: 0, fontSize: "1.05rem" }}>تغییر رمز</h2>
        <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>
          {passwordSet
            ? "رمز فعلی را وارد کنید و رمز جدید بگذارید (حداقل ۸ کاراکتر)."
            : "هنوز رمز دائمی ندارید. در «رمز فعلی» همان توکن bootstrap را بزنید و رمز جدید بسازید. بعد از این فقط با رمز جدید وارد می‌شوید."}
        </p>

        <form action={changePasswordAction} className="stack account-form">
          <label className="stack">
            <span className="muted">{passwordSet ? "رمز فعلی" : "توکن bootstrap (رمز فعلی)"}</span>
            <input
              type="password"
              name="current"
              required
              autoComplete="current-password"
              className="field-input"
            />
          </label>
          <label className="stack">
            <span className="muted">رمز جدید</span>
            <input
              type="password"
              name="next"
              required
              minLength={8}
              autoComplete="new-password"
              className="field-input"
            />
          </label>
          <label className="stack">
            <span className="muted">تکرار رمز جدید</span>
            <input
              type="password"
              name="confirm"
              required
              minLength={8}
              autoComplete="new-password"
              className="field-input"
            />
          </label>
          <button className="btn btn-primary" type="submit">
            ذخیره رمز
          </button>
        </form>

        {params.ok === "1" && <p className="pill pill--ok">رمز با موفقیت به‌روز شد.</p>}
        {params.error === "too_short" && (
          <p className="pill pill--unknown">رمز جدید باید حداقل ۸ کاراکتر باشد.</p>
        )}
        {params.error === "mismatch" && (
          <p className="pill pill--unknown">تکرار رمز با رمز جدید یکی نیست.</p>
        )}
        {params.error === "bad_current" && (
          <p className="pill pill--unknown">رمز فعلی / توکن bootstrap اشتباه است.</p>
        )}
        {params.error === "write_failed" && (
          <p className="pill pill--unknown">
            ذخیره رمز روی دیسک ممکن نشد. مسیر <code>OWNER_AUTH_FILE</code> و volume را در deploy
            بررسی کنید.
          </p>
        )}
      </div>

      <div className="panel stack account-panel">
        <h2 style={{ margin: 0, fontSize: "1.05rem" }}>جلسه</h2>
        <form action={logoutAction}>
          <button className="btn" type="submit">
            خروج از حساب
          </button>
        </form>
        <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>
          <Link href="/system">سیستم و دسترسی</Link> · bootstrap فقط تا وقتی که رمز تنظیم نشده کار
          می‌کند.
        </p>
      </div>
    </section>
  );
}
