import User from '../models/user.model.js';
import { sendEmail } from './email.service.js';
import db from './mongodb.service.js';
import bcrypt from 'bcryptjs';

export const registerUser = async (name, email, password) => {
  const userExists = await db.findOne(User, { email });
  if (userExists) {
    throw new Error('User already exists');
  }

  // Password hashing is handled by the pre-save hook in the model, 
  // but if we want to be 100% service based, we could hash here.
  // For now, db.create still triggers the model hooks.
  const user = await db.create(User, { name, email, password });
  
  if (user) {
    if (!user.welcomeEmailSent) {
      await sendEmail(user.email, user.name, 'registration');
      await db.findByIdAndUpdate(User, user._id, { welcomeEmailSent: true });
    }
    return user;
  } else {
    throw new Error('Invalid user data');
  }
};

export const loginUser = async (email, password) => {
  const user = await db.findOne(User, { email });
  
  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Manual password matching (since we lost user.matchPassword)
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  // Manual usage reset logic (since we lost user.checkAndResetUsage)
  const updatedUsage = calculateUsageReset(user.dailyUsage);
  
  const updatedUser = await db.findByIdAndUpdate(User, user._id, {
    dailyUsage: updatedUsage
  });

  return updatedUser;
};

// Helper to replace user.checkAndResetUsage()
const calculateUsageReset = (usage) => {
  const now = new Date();
  const resetInterval = 24 * 60 * 60 * 1000; // 24 hours

  let newUsage = usage ? { ...usage } : {
    messages: { count: 0, lastReset: now },
    images: { count: 0, lastReset: now }
  };

  if (newUsage.messages && now - new Date(newUsage.messages.lastReset) > resetInterval) {
    newUsage.messages.count = 0;
    newUsage.messages.lastReset = now;
  }
  if (newUsage.images && now - new Date(newUsage.images.lastReset) > resetInterval) {
    newUsage.images.count = 0;
    newUsage.images.lastReset = now;
  }

  return newUsage;
};
