import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ ok: true });

  const { session_id } = await req.json();
  if (!session_id) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    if (session.payment_status === "paid") {
      const supabase = await createClient();
      await supabase.rpc("mark_order_paid", { p_session_id: session_id });
      return NextResponse.json({ ok: true, paid: true });
    }
    return NextResponse.json({ ok: true, paid: false });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "verify_error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
