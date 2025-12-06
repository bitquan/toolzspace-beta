import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-11-17.clover",
  typescript: true,
});

export const STUDIO_PRICE = 200; // $2.00 in cents

export async function createCheckoutSession(
  userId: string,
  studioId: string,
  customerEmail: string
) {
  const session = await stripe.checkout.sessions.create({
    customer_email: customerEmail,
    client_reference_id: userId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price: process.env.STUDIO_PRICE_ID!,
        quantity: 1,
      },
    ],
    metadata: {
      userId,
      studioId,
    },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/studios/${studioId}?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/studios/${studioId}?canceled=true`,
    subscription_data: {
      metadata: {
        userId,
        studioId,
      },
    },
  });

  return session;
}

export async function createBillingPortalSession(customerId: string) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/account`,
  });

  return session;
}
