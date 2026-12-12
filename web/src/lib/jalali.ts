/** نمایش تاریخ/زمان به شمسی (Asia/Tehran) برای UI پنل. */

const TEHRAN = "Asia/Tehran";

export function formatJalaliDateTime(iso: string | null | undefined): string {
  if (!iso) return "ناموجود";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "ناموجود";
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: TEHRAN,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatJalaliDate(iso: string | null | undefined): string {
  if (!iso) return "ناموجود";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "ناموجود";
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: TEHRAN,
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}
