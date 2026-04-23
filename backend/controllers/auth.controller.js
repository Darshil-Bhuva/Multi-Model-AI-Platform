import * as authService from '../services/auth.service.js';
import { generateToken } from '../utils/jwt.utils.js';
import User from '../models/user.model.js';
import Subscription from '../models/subscription.model.js';
import PromptHistory from '../models/PromptHistory.js';
import stripe from '../config/stripe.js';

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const user = await authService.registerUser(name, email, password);
    const token = generateToken(user._id);
    const isProduction = process.env.NODE_ENV === 'production';

    res.status(201)
      .cookie('token', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'None' : 'Lax',
        maxAge: 12 * 60 * 60 * 1000,
      })
      .json({
        _id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        isSubscribed: user.isSubscribed,
        token: token,
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await authService.loginUser(email, password);
    const token = generateToken(user._id);
    const isProduction = process.env.NODE_ENV === 'production';

    res.status(200)
      .cookie('token', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'None' : 'Lax',
        maxAge: 12 * 60 * 60 * 1000,
      })
      .json({
        _id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        isSubscribed: user.isSubscribed,
        token: token,
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const sub = await Subscription.findOne({
      userId: user._id,
      subscriptionStatus: { $in: ['active', 'trialing', 'past_due', 'unpaid', 'cancel_at_period_end'] },
    }).sort({ createdAt: -1 });

    if (sub && (sub.subscriptionStatus === 'past_due' || sub.subscriptionStatus === 'unpaid')) {
      return res.status(400).json({
        message: "Your account deletion is restricted because of a 'Past Due' or 'Unpaid' subscription status. Please settle your outstanding balance before deleting your account."
      });
    }

    if (sub && sub.subscriptionId) {
      try {
        await stripe.subscriptions.cancel(sub.subscriptionId);
      } catch (err) {
        console.error("Stripe cancellation error:", err);
      }
    }

    await PromptHistory.deleteMany({ userId: user._id });
    await Subscription.deleteMany({ userId: user._id });
    await User.findByIdAndDelete(user._id);

    res.clearCookie('token');
    res.json({ message: "Account and all data deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
