import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { APP_DOMAIN, APP_NAME, APP_TAGLINE, NAV_ITEMS } from "@/lib/labels";
import { getSessionUser } from "@/lib/auth";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_NAME} — پنل مرکزی محصولات آرته`,
  description: APP_TAGLINE,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body style={{ fontFamily: "var(--font-vazirmatn), Vazirmatn, Tahoma, sans-serif" }}>
        <header className="shell-header">
          <div className="shell-header__inner">
            <Link href="/today" className="brand">
              <span className="brand__name">{APP_NAME}</span>
              <span className="brand__domain">{APP_DOMAIN}</span>
            </Link>
            <nav className="nav" aria-label="اصلی">
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
              <Link href="/metrics">کاتالوگ متریک</Link>
              {user ? (
                <span className="pill pill--ok" title={user.roles.join(", ")}>
                  {user.display_name}
                </span>
              ) : (
                <Link href="/login" className="btn btn-primary btn">
                  ورود
                </Link>
              )}
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
