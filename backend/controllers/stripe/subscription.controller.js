import * as subscriptionService from '../../services/stripe/subscription.service.js';
import Subscription from '../../models/subscription.model.js';
import User from '../../models/user.model.js';

export const getDetails = async (req, res) => {
  try {
    const sub = await Subscription.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 })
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

    const lastFailedPayment = sub.history?.filter(h => h.paymentStatus === 'failed').pop();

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
};

export const createCheckoutSession = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const session = await subscriptionService.createCheckoutSession(user);
    res.status(200).json({ url: session.url, message: 'Subscription session created' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const cancelSubscription = async (req, res) => {
  try {
    await subscriptionService.cancelSubscription(req.user._id);
    res.json({ message: 'Subscription will be canceled at the end of the billing period.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const resumeSubscription = async (req, res) => {
  try {
    await subscriptionService.resumeSubscription(req.user._id);
    res.json({ message: 'Subscription resumed successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const openBillingPortal = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.customerId) return res.status(400).json({ message: 'No billing account found.' });
    const session = await subscriptionService.getBillingPortal(user.customerId);
    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
