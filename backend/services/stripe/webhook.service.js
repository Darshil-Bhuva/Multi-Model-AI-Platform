import stripe from '../../config/stripe.js';
import User from '../../models/user.model.js';
import Subscription from '../../models/subscription.model.js';
import db from '../mongodb.service.js';

export const handleCheckoutSessionCompleted = async (session) => {
  const subscriptionId = session.subscription;
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const userId = subscription.metadata.userId;
  const item = subscription.items.data[0];

  const startDate = new Date(item.current_period_start * 1000);
  const endDate = new Date(item.current_period_end * 1000);

  const invoice = await stripe.invoices.retrieve(session.invoice, {
    expand: ["payment_intent", "charge"],
  });
  const receiptUrl = invoice.hosted_invoice_url;

  await db.findOneAndUpdate(
    Subscription,
    { userId },
    {
      userId,
      customerId: subscription.customer,
      subscriptionId: subscription.id,
      amountPaid: session.amount_total ? session.amount_total / 100 : 0,
      planName: "monthly",
      startDateOfPlan: startDate,
      endDateOfPlan: endDate,
      nextPaymentDate: endDate,
      paymentStatus: "paid",
      subscriptionStatus: subscription.status,
      $setOnInsert: { createdAt: new Date() },
      $push: {
        history: {
          date: new Date(),
          invoiceId: session.invoice,
          planName: "monthly",
          amount: session.amount_total ? session.amount_total / 100 : 0,
          paymentStatus: "paid",
          receiptUrl: receiptUrl,
        },
      },
    },
    { upsert: true }
  );

  await db.findByIdAndUpdate(User, userId, {
    plan: 'monthly',
    isSubscribed: true,
    subscriptionId: subscription.id,
    customerId: subscription.customer,
  });
};

export const handleInvoiceCreated = async (invoice) => {
  if (invoice.status === 'draft') {
    try {
      console.log(` Step 1: Finalizing draft invoice ${invoice.id}...`);
      const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);
      console.log(` Step 1 Success: Invoice is now ${finalizedInvoice.status}`);

      console.log(` Step 2: Attempting immediate payment for ${finalizedInvoice.id}...`);
      const paidInvoice = await stripe.invoices.pay(finalizedInvoice.id);
      console.log(` Step 2 Success: Payment status is now: ${paidInvoice.status}`);
    } catch (error) {
      console.error(`❌ Error in manual processing:`, error.message);
    }
  } else {
    console.log(`Invoice ${invoice.id} created with status: ${invoice.status}`);
  }
};

export const handleInvoicePaid = async (invoice) => {
  const userId = invoice.parent.subscription_details.metadata.userId;
  if (!userId) return;

  const isTrialEnd = invoice.billing_reason === "subscription_cycle";
  if (!isTrialEnd) return;

  await db.findOneAndUpdate(
    Subscription,
    { userId },
    {
      planName: "monthly",
      subscriptionStatus: "active",
      paymentStatus: invoice.status,
      amountPaid: invoice.amount_paid / 100,
      startDateOfPlan: new Date(invoice.lines.data[0].period.start * 1000),
      endDateOfPlan: new Date(invoice.lines.data[0].period.end * 1000),
      nextPaymentDate: new Date(invoice.lines.data[0].period.end * 1000),
      $push: {
        history: {
          date: new Date(invoice.lines.data[0].period.start * 1000),
          invoiceId: invoice.id,
          planName: "monthly",
          amount: invoice.amount_paid / 100,
          paymentStatus: invoice.status,
          receiptUrl: invoice.hosted_invoice_url,
        },
      },
    }
  );

  await db.findByIdAndUpdate(User, userId, {
    plan: "monthly",
    isSubscribed: true
  });
  console.log("🔥 ₹24.99 paid in subscription cycle");
};

export const handleInvoicePaymentFailed = async (invoice) => {
  const subscriptionId = invoice.parent.subscription_details.subscription;
  if (!subscriptionId) return;

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  await db.findOneAndUpdate(Subscription, { subscriptionId }, {
    paymentStatus: "failed",
    subscriptionStatus: subscription.status,
    $push: {
      history: {
        date: new Date(),
        invoiceId: invoice.id,
        planName: "monthly",
        amount: invoice.amount_due / 100,
        paymentStatus: "failed",
        receiptUrl: invoice.hosted_invoice_url,
      }
    }
  });

  await db.findOneAndUpdate(User, { customerId: invoice.customer }, {
    isSubscribed: false
  });
  console.log("Payment failed - access revoked");

};

export const handleSubscriptionDeleted = async (subscription) => {
  await Subscription.findOneAndUpdate(
    { subscriptionId: subscription.id },
    {
      subscriptionStatus: "canceled",
      paymentStatus: "paid",
      endDateOfPlan: new Date(subscription.ended_at * 1000 || Date.now()),
      nextPaymentDate: null,
    }
  );

  const userId = subscription.metadata?.userId;
  const customerId = subscription.customer;

  const update = {
    subscriptionId: null,
    isSubscribed: false,
    plan: 'trialing'
  };

  if (userId) {
    await db.findByIdAndUpdate(User, userId, update);
  } else if (customerId) {
    await db.findOneAndUpdate(User, { customerId }, update);
  }
  console.log(`Subscription canceled and user status updated for user: ${userId}`);

};

export const handleSubscriptionUpdated = async (subscription) => {
  const dbSubscription = await Subscription.findOne({ subscriptionId: subscription.id });
  if (!dbSubscription) return;

  if (subscription.status === "past_due" || subscription.status === "unpaid") {
    await db.findOneAndUpdate(User, { customerId: subscription.customer }, {
      isSubscribed: false
    });
  }

  if (subscription.cancel_at_period_end) {
    await db.findOneAndUpdate(
      Subscription,
      { subscriptionId: subscription.id },
      {
        subscriptionStatus: "cancel_at_period_end",
        nextPaymentDate: null,
      }
    );
  } else if (dbSubscription.subscriptionStatus === "cancel_at_period_end") {
    await db.findOneAndUpdate(
      Subscription,
      { subscriptionId: subscription.id },
      {
        subscriptionStatus: subscription.status,
        nextPaymentDate: dbSubscription.endDateOfPlan,
      }
    );
  } else if (subscription.status !== dbSubscription.subscriptionStatus) {
    await db.findOneAndUpdate(
      Subscription,
      { subscriptionId: subscription.id },
      { subscriptionStatus: subscription.status }
    );
  }
};

export const handleCustomerUpdated = async (event) => {
  const customer = event.data.object;
  const prev = event.data.previous_attributes;

  const newPm = customer.invoice_settings?.default_payment_method;
  const oldPm = prev?.invoice_settings?.default_payment_method;

  if (!oldPm) {
    console.log("❌ no change in payment method");
    return;
  }
  if (!newPm) {
    console.log("No default PM");
    return;
  }
  console.log("newPm : ", newPm);
  console.log("oldPm : ", oldPm);

  if (newPm === oldPm) {
    console.log("No PM change → skipping");
    return;
  }

  console.log("🔄 Customer default changed → syncing subscription");

  const subscription = await stripe.subscriptions.list({
    customer: customer.id,
    limit: 1,
    // status: "active" || "trialing",
  });
  console.log("subscirption :", subscription)
  const subscriptionId = subscription.data[0].id;
  if (subscription.default_payment_method !== newPm) {
    await stripe.subscriptions.update(subscriptionId, {
      default_payment_method: newPm,
    });
  }
  console.log("✅ Subscription synced with new default PM");
};

export const handlePaymentIntentSucceeded = async (paymentIntent) => {
  const invoiceId = paymentIntent.payment_details?.order_reference;

  if (!invoiceId) {
    console.log("❌ Not an invoice payment, skipping");
    return;
  }

  const customerId = paymentIntent.customer;
  const newPm = paymentIntent.payment_method;

  console.log("💳 PaymentIntent success PM:", newPm);

  const customer = await stripe.customers.retrieve(customerId, {
    expand: ["invoice_settings.default_payment_method"],
  });
  const oldPm = customer.invoice_settings.default_payment_method?.id;

  console.log("💳 oldPm :-> ", oldPm)

  if (newPm && newPm !== oldPm) {
    console.log("🔥 New card detected → updating default");

    const pm = await stripe.paymentMethods.retrieve(newPm);

    if (!pm.customer) {
      await stripe.paymentMethods.attach(newPm, {
        customer: customerId,
      });
    }

    await stripe.customers.update(customerId, {
      invoice_settings: {
        default_payment_method: newPm,
      },
    });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      limit: 1,
    });

    if (subscriptions.data.length > 0) {
      await stripe.subscriptions.update(subscriptions.data[0].id, {
        default_payment_method: newPm,
      });
    }

    console.log("✅ Default payment method updated");
  }
};

// export const handlePaymentMethodAttached = async (paymentMethod) => {
//   const customerId = paymentMethod.data.previous_attributes.customer;
//   console.log("customerId : ", customerId)
//   if (!customerId) return;
//   const paymentMethods = await stripe.paymentMethods.list({
//       customer: customerId,
//       type: "card",
//   });
//   if (paymentMethods.data.length === 0) {
//       console.log("⚠️ No payment methods left");
//       return;
//   }

//   const newDefaultPM = paymentMethods.data[0].id;

//   console.log("🔄 Switching to backup card:", newDefaultPM);

//   // update customer
//   await stripe.customers.update(customerId, {
//       invoice_settings: {
//           default_payment_method: newDefaultPM,
//       },
//   });

//   const subscription = await stripe.subscriptions.list({
//       customer: customerId,
//       status: "active",
//       limit: 1
//   });
//   console.log("sub", subscription)
//   const subscriptionId = subscription.data[0].id;
//   await stripe.subscriptions.update(subscriptionId, {
//       default_payment_method: newDefaultPM,
//   });

//   console.log("✅ Backup card applied");
// }

