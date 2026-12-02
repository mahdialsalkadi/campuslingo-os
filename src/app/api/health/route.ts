import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "campuslingo-os",
    realtimeMode: process.env.NEXT_PUBLIC_SUPABASE_URL ? "supabase" : "local-broadcast",
  });
}
