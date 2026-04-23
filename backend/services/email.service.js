import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const emailTemplates = {
  registration: {
    subject: 'Welcome to Multimodel Prompt Platform',
    text: (username) =>
      `Hello ${username}!!\n\nYou are successfully registered to Dynamic Multi-Model Prompt Execution and Response Comparison Platform.`,
  },
  resetPassword: {
    subject: 'Reset Your Password',
    text: (username) =>
      `Hello ${username},\n\nYour password has been reset successfully.`,
  },
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.GOOGLE_APP_PASSWORD,
  },
});

export const sendEmail = async (email, username, action) => {
  try {
    const template = emailTemplates[action];

    if (!template) {
      throw new Error('Invalid email action');
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: template.subject,
      text: template.text(username),
    });

    console.log('✅ Email sent:', info.response);
    return info;
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw error;
  }
};
