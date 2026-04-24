import stripe from '../../config/stripe.js';
import Subscription from '../../models/subscription.model.js';
import User from '../../models/user.model.js';
import db from '../mongodb.service.js';

export const createCheckoutSession = async (user, plan) => {
  const existing = await Subscription.findOne({
    userId: user._id,
    subscriptionStatus: { $in: ["trialing", "active", "cancel_at_period_end"] },
  });

  if (existing) {
    if (existing.subscriptionStatus === "cancel_at_period_end") {
      throw new Error("You already have a subscription that is scheduled to cancel. Please resume it instead.");
    }
    throw new Error("Subscription already active");
  }

  const hadPreviousSub = await Subscription.findOne({ userId: user._id });
  let customerId = user.customerId;

  if (!hadPreviousSub) {
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user._id.toString() },
      });
      customerId = customer.id;
      await db.findByIdAndUpdate(User, user._id, { customerId });
    }

    return await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      customer: customerId,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: '1-Day Trial - Multi-Model AI Comparison',
              description: 'Initial setup fee for 24-hour access',
            },
            unit_amount: 99,
          },
          quantity: 1,
        },
        {
          price: process.env.STRIPE_MONTHLY_PLAN_PRICE_ID,
          quantity: 1,
        },
      ],
      metadata: { userId: user._id.toString() },
      subscription_data: {
        trial_period_days: 1,
        metadata: { userId: user._id.toString() },
      },
      success_url: `${process.env.FRONTEND_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/`,
    });
  }

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name,
      metadata: { userId: user._id.toString() },
    });
    customerId = customer.id;
    await db.findByIdAndUpdate(User, user._id, { customerId });
  }

  return await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [
      {
        price: process.env.STRIPE_MONTHLY_PLAN_PRICE_ID,
        quantity: 1,
      },
    ],
    payment_method_collection: "always",
    success_url: `${process.env.FRONTEND_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/`,
    metadata: { userId: user._id.toString(), type: "subscription" },
    subscription_data: {
      metadata: { userId: user._id.toString(), type: "subscription" },
    },
  });
};

export const cancelSubscription = async (userId) => {
  const sub = await Subscription.findOne({
    userId,
    subscriptionStatus: { $in: ['active', 'trialing'] },
  }).sort({ createdAt: -1 });

  if (!sub || !sub.subscriptionId) {
    throw new Error('Subscription record not found.');
  }

  return await stripe.subscriptions.update(sub.subscriptionId, {
    cancel_at_period_end: true,
  });
};

export const resumeSubscription = async (userId) => {
  const sub = await Subscription.findOne({
    userId,
    subscriptionStatus: 'cancel_at_period_end',
  }).sort({ createdAt: -1 });

  if (!sub || !sub.subscriptionId) {
    throw new Error('No pending cancellation found.');
  }

  return await stripe.subscriptions.update(sub.subscriptionId, {
    cancel_at_period_end: false,
  });
};

export const getBillingPortal = async (customerId) => {
  return await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.FRONTEND_URL}/`,
  });
};
