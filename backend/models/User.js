import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  plan: { type: String, enum: ["trialing", "monthly"], default: "trialing" },
  dailyUsage: {
    messages: { count: { type: Number, default: 0 }, lastReset: { type: Date, default: Date.now } },
    images: { count: { type: Number, default: 0 }, lastReset: { type: Date, default: Date.now } }
  },
  createdAt: { type: Date, default: Date.now },
  welcomeEmailSent: {
    type: Boolean,
    default: false
  },
  subscriptionId: {
    type: String,
    default: null,
  },
  customerId: {
    type: String,
    default: null
  },
  isSubscribed: {
    type: Boolean,
    default: false
  }
});

// Update daily usage
userSchema.methods.checkAndResetUsage = function () {
  if (!this.dailyUsage) {
    this.dailyUsage = {
      messages: { count: 0, lastReset: Date.now() },
      images: { count: 0, lastReset: Date.now() }
    };
  }

  const now = new Date();
  const resetInterval = 24 * 60 * 60 * 1000; // 24 hours

  if (this.dailyUsage.messages && now - this.dailyUsage.messages.lastReset > resetInterval) {
    this.dailyUsage.messages.count = 0;
    this.dailyUsage.messages.lastReset = now;
  }
  if (this.dailyUsage.images && now - this.dailyUsage.images.lastReset > resetInterval) {
    this.dailyUsage.images.count = 0;
    this.dailyUsage.images.lastReset = now;
  }
};

// Validating password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Pre-save to hash password
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

export default mongoose.model("User", userSchema);
