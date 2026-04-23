import express from 'express';
import * as subscriptionController from '../controllers/stripe/subscription.controller.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/details', protect, subscriptionController.getDetails);
router.post('/create-checkout-session', protect, subscriptionController.createCheckoutSession);
router.post('/cancel', protect, subscriptionController.cancelSubscription);
router.post('/resume', protect, subscriptionController.resumeSubscription);
router.post('/billing-portal', protect, subscriptionController.openBillingPortal);

export default router;
