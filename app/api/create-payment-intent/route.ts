import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { amount, cart, userId, useWallet } = await req.json();

    if (!amount || !cart || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      metadata: {
        userId,
        itemCount: cart.length,
      },
    });

    // Create orders in database for each store in cart
    const ordersData = [];
    const groupedByStore = cart.reduce(
      (acc: Record<string, any[]>, item: any) => {
        if (!acc[item.store_id]) acc[item.store_id] = [];
        acc[item.store_id].push(item);
        return acc;
      },
      {}
    );

    // Calculate store totals
    for (const [storeId, items] of Object.entries(groupedByStore)) {
      const storeTotal = (items as any[]).reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      const { data: order, error: orderError } = await supabaseAdmin!
        .from('orders')
        .insert([
          {
            user_id: userId,
            store_id: storeId,
            total: storeTotal,
            status: 'pending',
            stripe_payment_intent_id: paymentIntent.id,
          },
        ])
        .select()
        .single();

      if (orderError) throw orderError;

      // Insert order items
      const itemsForOrder = (items as any[]).map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      }));

      const { error: itemError } = await supabaseAdmin!
        .from('order_items')
        .insert(itemsForOrder);

      if (itemError) throw itemError;

      ordersData.push(order.id);
    }

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      orderId: ordersData[0], // Return first order ID
    });
  } catch (error) {
    console.error('Payment intent error:', error);
    return NextResponse.json(
      { error: 'Failed to create payment intent' },
      { status: 500 }
    );
  }
}
