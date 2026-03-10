import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = createClient();

  await supabase.auth.signOut();

  const redirectUrl = new URL("/admin/login", request.url);
  return NextResponse.redirect(redirectUrl, { status: 303 });
}