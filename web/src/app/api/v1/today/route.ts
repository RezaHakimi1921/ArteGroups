import { NextResponse } from "next/server";
import { getSessionUser, hasScope } from "@/lib/auth";
import { buildTodayAlerts, todayEmptyMessage } from "@/lib/today";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!hasScope(user, "portfolio.view") && !hasScope(user, "product.view:*")) {
    return NextResponse.json(
      { error: "unauthorized", message: "مشاهدهٔ «امروز» نیازمند مجوز است." },
      { status: 401 },
    );
  }

  const alerts = buildTodayAlerts();
  return NextResponse.json(
    {
      alerts,
      empty: todayEmptyMessage(alerts),
      mutating_actions_enabled: false,
    },
    { status: 200 },
  );
}
