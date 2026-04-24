import * as authService from '../services/auth.service.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.utils.js';
import User from '../models/user.model.js';
import Subscription from '../models/subscription.model.js';
import PromptHistory from '../models/PromptHistory.js';
import stripe from '../config/stripe.js';
import db from '../services/mongodb.service.js';

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const user = await authService.registerUser(name, email, password);
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token to user
    await db.findByIdAndUpdate(User, user._id, { refreshToken });

    const isProduction = process.env.NODE_ENV === 'production';

    res.status(201)
      .cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'None' : 'Lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .json({
        _id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        isSubscribed: user.isSubscribed,
        token: accessToken,
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await authService.loginUser(email, password);
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token to user
    await db.findByIdAndUpdate(User, user._id, { refreshToken });

    const isProduction = process.env.NODE_ENV === 'production';

    res.status(200)
      .cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'None' : 'Lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .json({
        _id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        isSubscribed: user.isSubscribed,
        token: accessToken,
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await db.findById(User, req.user._id);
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
    const user = await db.findById(User, req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const sub = await db.findOne(Subscription, {
      userId: user._id,
      subscriptionStatus: { $in: ['active', 'trialing', 'past_due', 'unpaid', 'cancel_at_period_end'] },
    });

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

    await db.deleteMany(PromptHistory, { userId: user._id });
    await db.deleteMany(Subscription, { userId: user._id });
    await db.findByIdAndUpdate(User, user._id, { isDeleted: true }); // Or use db.deleteMany/One if you want hard delete
    // Actually, following original logic:
    await db.deleteMany(User, { _id: user._id });

    res.clearCookie('refreshToken');
    res.json({ message: "Account and all data deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const refreshToken = async (req, res) => {
  console.log("----Refresh token request-----");
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token missing" });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await db.findById(User, decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = generateAccessToken(user._id);
    res.json({ token: newAccessToken });
  } catch (error) {
    res.status(403).json({ message: "Invalid refresh token" });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      await db.findOneAndUpdate(User, { refreshToken }, { refreshToken: null });
    }
    res.clearCookie('refreshToken');
    res.json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
