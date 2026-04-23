import express from 'express';
import * as webhookController from '../controllers/stripe/webhook.controller.js';

const router = express.Router();

router.post('/webhook', express.raw({ type: 'application/json' }), webhookController.handleWebhook);

export default router;
