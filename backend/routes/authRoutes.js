import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import sendEmail from "../services/emailService.js";
import Stripe from "stripe";
import Subscription from "../models/subscripitonModel.js";
import PromptHistory from "../models/PromptHistory.js";
import { protect } from "../middleware/authMiddleware.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "default_secret_key", {
    expiresIn: "12h",
  });
};

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({ name, email, password });

    if (user) {
      // Send email only if not already sent
      if (!user.welcomeEmailSent) {
        sendEmail(user.email, user.name, "registration");
        user.welcomeEmailSent = true;
        await user.save();
      }
      const token = generateToken(user._id);
      const isProduction = process.env.NODE_ENV === 'production';
      res.status(201)
        .cookie('token', token, {
          httpOnly: true,
          secure: isProduction,           // false on localhost (HTTP), true on prod (HTTPS)
          sameSite: isProduction ? 'None' : 'Lax', // Lax works cross-port on localhost
          maxAge: 12 * 60 * 60 * 1000,   // 12 hours (matches JWT expiry)
        })
        .json({
          _id: user._id,
          name: user.name,
          email: user.email,
          plan: user.plan,
          isSubscribed: user.isSubscribed,
          token: token,
        });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      // Sync usage on login
      user.checkAndResetUsage();
      await user.save();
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
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Get current logged in user profile
router.get("/me", protect, async (req, res) => {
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
});

// Delete account
router.delete("/delete-account", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 1. Cancel active subscription in Stripe if exists
    const sub = await Subscription.findOne({
      userId: user._id,
      subscriptionStatus: { $in: ['active', 'trialing', 'past_due', 'unpaid', 'cancel_at_period_end'] },
    }).sort({ createdAt: -1 });

    // Block deletion if payment is past due or unpaid
    if (sub && (sub.subscriptionStatus === 'past_due' || sub.subscriptionStatus === 'unpaid')) {
      return res.status(400).json({
        message: "Your account deletion is restricted because of a 'Past Due' or 'Unpaid' subscription status. Please settle your outstanding balance before deleting your account."
      });
    }

    if (sub && sub.subscriptionId) {
      try {
        await stripe.subscriptions.cancel(sub.subscriptionId);
      } catch (stripeErr) {
        console.error("Stripe cancellation error during account deletion:", stripeErr);
        // Continue even if stripe fails (maybe subscription already canceled)
      }
    }

    // 2. Delete user data
    await PromptHistory.deleteMany({ userId: user._id });
    await Subscription.deleteMany({ userId: user._id });
    await User.findByIdAndDelete(user._id);

    // 3. Clear cookie
    res.clearCookie('token');

    res.json({ message: "Account and all data deleted successfully" });
  } catch (error) {
    console.error("Account deletion error:", error);
    res.status(500).json({ error: error.message });
  }
});


export default router;
