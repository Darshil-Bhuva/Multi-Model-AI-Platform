import stripe from '../../config/stripe.js';
import * as webhookService from '../../services/stripe/webhook.service.js';

export const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const data = event.data.object;
  try {
    switch (event.type) {
      case "checkout.session.completed":
        console.log(`event data of ${event.type} :`, event);
        await webhookService.handleCheckoutSessionCompleted(data);
        break;
      case "invoice.created":
        console.log(`event data of ${event.type} :`, event);
        await webhookService.handleInvoiceCreated(data);
        break;
      case "invoice.paid":
        console.log(`event data of ${event.type} :`, event);
        await webhookService.handleInvoicePaid(data);
        break;
      case "invoice.payment_failed":
        console.log(`event data of ${event.type} :`, event);
        await webhookService.handleInvoicePaymentFailed(data);
        break;
      case "customer.subscription.deleted":
        console.log(`event data of ${event.type} :`, event);
        await webhookService.handleSubscriptionDeleted(data);
        break;
      case "customer.subscription.updated":
        console.log(`event data of ${event.type} :`, event);
        await webhookService.handleSubscriptionUpdated(data);
        break;
      case "customer.updated":
        console.log(`event data of ${event.type} :`, event);
        await webhookService.handleCustomerUpdated(event);
        break;
      case "payment_intent.succeeded":
        console.log(`event data of ${event.type} :`, event);
        await webhookService.handlePaymentIntentSucceeded(data);
        break;
      // case "payment_method.attached":
      //   console.log(`event data of ${event.type} :`, event);
      //   await webhookService.handlePaymentMethodAttached(data);
      //   break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
