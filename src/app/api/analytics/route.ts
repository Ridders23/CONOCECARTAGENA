import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/server-utils";

type AnalyticsPayload = {
  eventName?: string;
  planId?: string | null;
  metadata?: Record<string, unknown>;
};

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(`analytics:${ip}`, 60, 60_000);

  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = (await request.json()) as AnalyticsPayload;
    const eventName = body.eventName?.trim();

    if (!eventName) {
      return NextResponse.json({ error: "Missing event name" }, { status: 400 });
    }

    const adminClient = createAdminClient();

    if (!adminClient) {
      return NextResponse.json({ success: false, skipped: true }, { status: 202 });
    }

    const { error } = await adminClient.from("analytics_events").insert([
      {
        event_name: eventName,
        plan_id: body.planId || null,
        metadata: body.metadata || {},
      },
    ]);

    if (error) {
      console.error("Analytics insert error:", error);
      return NextResponse.json({ error: "Could not store analytics event" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json({ error: "Invalid analytics payload" }, { status: 400 });
  }
}