import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      {
        error: "unauthorized",
        message: "ورود لازم است. SSO هنوز پیکربندی نشده است.",
      },
      { status: 401 },
    );
  }

  return NextResponse.json({ user }, { status: 200 });
}
