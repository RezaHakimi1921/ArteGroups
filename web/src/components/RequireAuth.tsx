import Link from "next/link";
import type { ReactNode } from "react";

export function RequireAuth({
  allowed,
  children,
  message = "برای مشاهدهٔ این بخش ورود و مجوز لازم است.",
}: {
  allowed: boolean;
  children: ReactNode;
  message?: string;
}) {
  if (!allowed) {
    return (
      <section className="panel">
        <h1>دسترسی لازم است</h1>
        <p className="lede">{message}</p>
        <Link href="/login" className="btn btn-primary">
          ورود
        </Link>
      </section>
    );
  }
  return <>{children}</>;
}
