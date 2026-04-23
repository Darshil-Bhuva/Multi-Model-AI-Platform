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
      return res.json({ 
        planName: null, 
        subscriptionStatus: 'none', 
        startDateOfPlan: null, 
        endDateOfPlan: null,
        hadPreviousSub: false
      });
    }

    const lastFailedPayment = sub.history && sub.history.length > 0 
      ? sub.history.filter(h => h.paymentStatus === 'failed').pop() 
      : null;

    res.json({
      planName: sub.planName,
      subscriptionStatus: sub.subscriptionStatus,
      startDateOfPlan: sub.startDateOfPlan,
      endDateOfPlan: sub.endDateOfPlan,
      hadPreviousSub: true,
      cancelAtPeriodEnd: sub.subscriptionStatus === 'cancel_at_period_end',
      paymentUrl: (sub.subscriptionStatus === 'past_due' || sub.subscriptionStatus === 'unpaid') ? lastFailedPayment?.receiptUrl : null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/subscription/billing-portal ────────────────────────────────────
router.post('/billing-portal', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || !user.customerId) {
      return res.status(400).json({ message: 'No billing account found. Subscribe first.' });
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.customerId,
      return_url: `${process.env.FRONTEND_URL}/`,
    });

    res.json({ url: portalSession.url });
  } catch (err) {
    console.error('Billing portal error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/subscription/cancel ───────────────────────────────────────────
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

    await stripe.subscriptions.update(sub.subscriptionId, {
      cancel_at_period_end: true,
    });

    res.json({ message: 'Subscription will be canceled at the end of the billing period.' });
  } catch (err) {
    console.error('Cancel subscription error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/subscription/resume ───────────────────────────────────────────
router.post('/resume', protect, async (req, res) => {
  try {
    const sub = await Subscription.findOne({
      userId: req.user._id,
      subscriptionStatus: 'cancel_at_period_end',
    }).sort({ createdAt: -1 });

    if (!sub || !sub.subscriptionId) {
      return res.status(400).json({ message: 'No pending cancellation found.' });
    }

    await stripe.subscriptions.update(sub.subscriptionId, {
      cancel_at_period_end: false,
    });

    res.json({ message: 'Subscription resumed successfully.' });
  } catch (err) {
    console.error('Resume subscription error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/subscription/create-checkout-session ──────────────────────────
router.post('/create-checkout-session', protect, async (req, res) => {
  try {
    const user = await db.findById(User, { _id: req.user._id });
    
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

    // Check if user ever had a subscription record in our DB
    const hadPreviousSub = await Subscription.findOne({ userId: user._id });

    let customerId = user.customerId;

    // ELIGIBLE FOR TRIAL: Never had a subscription record in our DB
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
              unit_amount: 99, 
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
        success_url: `${process.env.FRONTEND_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/`,
      });
      return res.status(200).json({ url: session.url, message: 'subscription created' });
    }

    // NOT ELIGIBLE FOR TRIAL: Returning user (hadPreviousSub is true)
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
});

export default router;
