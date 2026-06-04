import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStripe, toStripeAmount } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      { error: "Card payment not configured" },
      { status: 400 }
    );
  }

  const { order_id } = await req.json();
  if (!order_id) {
    return NextResponse.json({ error: "Missing order_id" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("order_payment_info", {
    p_order_id: order_id,
  });
  if (error || !data?.found) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const origin =
    req.headers.get("origin") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    new URL(req.url).origin;

  const currency = (data.currency_code as string).toLowerCase();

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency,
            unit_amount: toStripeAmount(Number(data.total), currency),
            product_data: { name: `Order ${data.order_number}` },
          },
        },
      ],
      customer_email: data.customer_email || undefined,
      metadata: { order_id, order_number: data.order_number },
      success_url: `${origin}/checkout/success?order=${data.order_number}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout`,
    });

    await supabase.rpc("attach_stripe_session", {
      p_order_id: order_id,
      p_session_id: session.id,
    });

    return NextResponse.json({ url: session.url });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "stripe_error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
