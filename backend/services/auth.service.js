import User from '../models/user.model.js';
import { generateToken } from '../utils/jwt.utils.js';
import { sendEmail } from './email.service.js';

export const registerUser = async (name, email, password) => {
  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new Error('User already exists');
  }

  const user = await User.create({ name, email, password });
  if (user) {
    if (!user.welcomeEmailSent) {
      await sendEmail(user.email, user.name, 'registration');
      user.welcomeEmailSent = true;
      await user.save();
    }
    return user;
  } else {
    throw new Error('Invalid user data');
  }
};

export const loginUser = async (email, password) => {
  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    user.checkAndResetUsage();
    await user.save();
    return user;
  } else {
    throw new Error('Invalid email or password');
  }
};
