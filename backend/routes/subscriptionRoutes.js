/**
 * SUBSCRIPTION ROUTES
 * ===================
 * Frontend calls:
 *   GET  /api/subscription/status                — check if current user has active plan
 *   POST /api/subscription/create-checkout-session — create Stripe Checkout session & return URL
 *   POST /api/subscription/webhook                — Stripe webhook (raw body needed — see server.js)
 *
 * YOU NEED TO:
 *   1. npm install stripe  (in /backend)
 *   2. Add these to your .env:
 *        STRIPE_SECRET_KEY=sk_test_...
 *        STRIPE_WEBHOOK_SECRET=whsec_...
 *        STRIPE_MONTHLY_PRICE_ID=price_...   (from Stripe dashboard)
 *        FRONTEND_URL=http://localhost:3000
 *   3. Register route in server.js:
 *        import subscriptionRoutes from './routes/subscriptionRoutes.js';
 *        app.use('/api/subscription', subscriptionRoutes);
 *      AND add raw body parser BEFORE express.json() for webhook:
 *        app.use('/api/subscription/webhook', express.raw({ type: 'application/json' }));
 */

import express from 'express';
import Stripe from 'stripe';
import { protect } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import Subscription from '../models/subscripitonModel.js';
import db from '../services/mongodb.service.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);


// ─── GET /api/subscription/details ───────────────────────────────────────────
// Returns plan name, status, start & end dates for the profile card.
router.get('/details', protect, async (req, res) => {
  try {
    const sub = await Subscription.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('planName subscriptionStatus startDateOfPlan endDateOfPlan history')
      .lean();

    if (!sub) {
      return res.json({ planName: null, subscriptionStatus: 'none', startDateOfPlan: null, endDateOfPlan: null });
    }

    const lastFailedPayment = sub.history && sub.history.length > 0 
      ? sub.history.filter(h => h.paymentStatus === 'failed').pop() 
      : null;

    res.json({
      planName: sub.planName,
      subscriptionStatus: sub.subscriptionStatus,
      startDateOfPlan: sub.startDateOfPlan,
      endDateOfPlan: sub.endDateOfPlan,
      cancelAtPeriodEnd: sub.subscriptionStatus === 'cancel_at_period_end',
      paymentUrl: (sub.subscriptionStatus === 'past_due' || sub.subscriptionStatus === 'unpaid') ? lastFailedPayment?.receiptUrl : null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/subscription/billing-portal ────────────────────────────────────
// Creates a Stripe Customer Portal session and returns the URL.
// The portal shows all invoices, payment history, receipts, and lets users
// update their payment method — all hosted by Stripe.
router.post('/billing-portal', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || !user.customerId) {
      return res.status(400).json({ message: 'No billing account found. Subscribe first.' });
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.customerId,
      return_url: `${process.env.FRONTEND_URL}/`,   // back to app after done
    });

    res.json({ url: portalSession.url });
  } catch (err) {
    console.error('Billing portal error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/subscription/cancel ───────────────────────────────────────────
// Sets cancel_at_period_end = true. User keeps access until period ends.
router.post('/cancel', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || !user.isSubscribed) {
      return res.status(400).json({ message: 'No active subscription to cancel.' });
    }

    const sub = await Subscription.findOne({
      userId: req.user._id,
      subscriptionStatus: { $in: ['active', 'trialing'] },
    }).sort({ createdAt: -1 });

    if (!sub || !sub.subscriptionId) {
      return res.status(400).json({ message: 'Subscription record not found.' });
    }

    // Tell Stripe: cancel at end of period (not immediately)
    await stripe.subscriptions.update(sub.subscriptionId, {
      cancel_at_period_end: true,
    });

    // Mark in DB as pending cancellation (user still has access)
    // sub.subscriptionStatus = 'cancel_at_period_end';
    // await sub.save();

    res.json({ message: 'Subscription will be canceled at the end of the billing period.' });
  } catch (err) {
    console.error('Cancel subscription error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/subscription/resume ───────────────────────────────────────────
// Resumes a subscription that was set to cancel_at_period_end.
router.post('/resume', protect, async (req, res) => {
  try {
    const sub = await Subscription.findOne({
      userId: req.user._id,
      subscriptionStatus: 'cancel_at_period_end',
    }).sort({ createdAt: -1 });

    if (!sub || !sub.subscriptionId) {
      return res.status(400).json({ message: 'No pending cancellation found.' });
    }

    // Remove the cancel_at_period_end flag on Stripe
    await stripe.subscriptions.update(sub.subscriptionId, {
      cancel_at_period_end: false,
    });

    // Restore DB status
    // sub.subscriptionStatus = 'active';
    // await sub.save();

    res.json({ message: 'Subscription resumed successfully.' });
  } catch (err) {
    console.error('Resume subscription error:', err);
    res.status(500).json({ message: err.message });
  }
});


// ─── POST /api/subscription/create-checkout-session ──────────────────────────
// Creates a Stripe Checkout session and returns { url } to redirect the user.
router.post('/create-checkout-session', protect, async (req, res) => {
  try {
    const user = await db.findById(User, { _id: req.user._id });
    console.log("user : ", user);
    const existing = await Subscription.findOne({
      userId: user._id,
      subscriptionStatus: { $in: ["trialing", "active", "cancel_at_period_end"] },
    });

    if (existing) {
      if (existing.subscriptionStatus === "cancel_at_period_end") {
        return res.status(400).json({ message: "You already have a subscription that is scheduled to cancel. Please resume it instead." });
      }
      return res.status(400).json({ message: "Subscription already active" });
    }

    // Check if user ever had a subscription before (for no-trial logic)
    const hadPreviousSub = await Subscription.findOne({ userId: user._id });

    let customerId = user.customerId;

    // First time subscribing AND never had a subscription before
    if (!customerId && !hadPreviousSub) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user._id.toString() },
      });

      customerId = customer.id;

      await db.findByIdAndUpdate(User, user._id, { customerId });


      const session = await stripe.checkout.sessions.create({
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
              unit_amount: 99, // Stripe requires amounts in cents (99 cents)
            },
            quantity: 1,
          },
          {
            price: process.env.STRIPE_MONTHLY_PLAN_PRICE_ID,
            quantity: 1,
          },
        ],
        metadata: {
          userId: user._id.toString(),
        },
        subscription_data: {
          trial_period_days: 1,
          metadata: {
            userId: user._id.toString(),
          },
        },

        // Where to redirect the user after they complete or cancel the payment
        success_url: `${process.env.FRONTEND_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/`,
      });
      return res.status(200).json({ url: session.url, message: 'subscription created' });
    }

    // user resubscribe (or returning user)
    // If they have no customerId but had a previous sub, create a customer first
    if (!customerId) {
        const customer = await stripe.customers.create({
            email: user.email,
            name: user.name,
            metadata: { userId: user._id.toString() },
        });
        customerId = customer.id;
        await db.findByIdAndUpdate(User, user._id, { customerId });
    }

    const session = await stripe.checkout.sessions.create({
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

      metadata: {
        userId: user._id.toString(),
        type: "subscription",
      },
      subscription_data: {
        metadata: {
          userId: user._id.toString(),
          type: "subscription",
        },
      },
    });

    res.status(200).json({ url: session.url, message: 'subscription created' });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    res.status(500).json({ message: error.message });
  }

  // try {
  //     const user = await User.findById(req.user._id);

  //     // Re-use existing Stripe customer or create a new one
  //     let customerId = user.customerId;
  //     if (!customerId) {
  //         const customer = await stripe.customers.create({
  //             email: user.email,
  //             name: user.name,
  //             metadata: { userId: user._id.toString() },
  //         });
  //         customerId = customer.id;
  //         user.customerId = customerId;
  //         await user.save();
  //     }

  //     const session = await stripe.checkout.sessions.create({
  //         customer: customerId,
  //         payment_method_types: ['card'],
  //         mode: 'subscription',
  //         line_items: [
  //             {
  //                 price: process.env.STRIPE_MONTHLY_PLAN_PRICE_ID,
  //                 quantity: 1,
  //             },
  //         ],
  // success_url: `${process.env.FRONTEND_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
  // cancel_url: `${process.env.FRONTEND_URL}/`,
  //         metadata: { userId: user._id.toString() },
  //     });

  //     res.json({ url: session.url });
  // } catch (err) {
  //     console.error('Stripe checkout error:', err);
  //     res.status(500).json({ message: err.message });
  // }
});



export default router;
