import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY is not defined in .env');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default stripe;
