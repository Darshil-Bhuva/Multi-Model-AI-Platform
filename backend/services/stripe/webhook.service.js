import stripe from '../../config/stripe.js';
import User from '../../models/user.model.js';
import Subscription from '../../models/subscription.model.js';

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

  await Subscription.findOneAndUpdate(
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

  await User.findByIdAndUpdate(userId, {
    plan: 'monthly',
    isSubscribed: true,
    subscriptionId: subscription.id,
    customerId: subscription.customer,
  });
};

export const handleInvoicePaid = async (invoice) => {
  const userId = invoice.subscription_details?.metadata?.userId;
  if (!userId) return;

  const isTrialEnd = invoice.billing_reason === "subscription_cycle";
  if (!isTrialEnd) return;

  await Subscription.findOneAndUpdate(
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

  await User.findByIdAndUpdate(userId, {
    plan: "monthly",
    isSubscribed: true
  });
};

export const handleInvoicePaymentFailed = async (invoice) => {
  const subscriptionId = invoice.subscription;
  if (!subscriptionId) return;

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  await Subscription.findOneAndUpdate({ subscriptionId }, {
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

  await User.findOneAndUpdate({ customerId: invoice.customer }, {
    isSubscribed: false
  });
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
    await User.findByIdAndUpdate(userId, update);
  } else if (customerId) {
    await User.findOneAndUpdate({ customerId }, update);
  }
};

export const handleSubscriptionUpdated = async (subscription) => {
  const dbSubscription = await Subscription.findOne({ subscriptionId: subscription.id });
  if (!dbSubscription) return;

  if (subscription.status === "past_due" || subscription.status === "unpaid") {
    await User.findOneAndUpdate({ customerId: subscription.customer }, {
      isSubscribed: false
    });
  }

  if (subscription.cancel_at_period_end) {
    await Subscription.findOneAndUpdate(
      { subscriptionId: subscription.id },
      {
        subscriptionStatus: "cancel_at_period_end",
        nextPaymentDate: null,
      }
    );
  } else if (dbSubscription.subscriptionStatus === "cancel_at_period_end") {
    await Subscription.findOneAndUpdate(
      { subscriptionId: subscription.id },
      {
        subscriptionStatus: subscription.status,
        nextPaymentDate: dbSubscription.endDateOfPlan,
      }
    );
  } else if (subscription.status !== dbSubscription.subscriptionStatus) {
    await Subscription.findOneAndUpdate(
      { subscriptionId: subscription.id },
      { subscriptionStatus: subscription.status }
    );
  }
};
