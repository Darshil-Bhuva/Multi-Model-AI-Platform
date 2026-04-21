import express from 'express';
import Stripe from 'stripe';
import { protect } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import Subscription from '../models/subscripitonModel.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);



// ─── POST /api/subscription/webhook ──────────────────────────────────────────
// Stripe sends events here. Make sure raw body middleware is applied BEFORE
// express.json() for this route in server.js.
router.post('/', async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        const data = event.data.object;
        switch (event.type) {

            // case 'checkout.session.completed': {
            //     const session = event.data.object;
            //     const userId = session.metadata?.userId;
            //     if (!userId) break;

            //     const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription);

            //     // Upsert Subscription document
            //     await Subscription.findOneAndUpdate(
            //         { userId },
            //         {
            //             userId,
            //             customerId: session.customer,
            //             subscriptionId: session.subscription,
            //             planName: 'monthly',
            //             amountPaid: session.amount_total / 100,
            //             currency: session.currency?.toUpperCase() || 'USD',
            //             startDateOfPlan: new Date(stripeSubscription.current_period_start * 1000),
            //             endDateOfPlan: new Date(stripeSubscription.current_period_end * 1000),
            //             nextPaymentDate: new Date(stripeSubscription.current_period_end * 1000),
            //             paymentStatus: 'paid',
            //             subscriptionStatus: stripeSubscription.status,
            //             $push: {
            //                 history: {
            //                     date: new Date(),
            //                     invoiceId: session.invoice,
            //                     planName: 'monthly',
            //                     amount: session.amount_total / 100,
            //                     paymentStatus: 'paid',
            //                 },
            //             },
            //         },
            //         { upsert: true, new: true }
            //     );

            //     // Update user plan + mark isSubscribed: true
            //     await User.findByIdAndUpdate(userId, {
            //         plan: 'monthly',
            //         isSubscribed: true,
            //         subscriptionId: session.subscription,
            //         customerId: session.customer,
            //     });

            //     break;
            // }
            case "checkout.session.completed": {
                console.log(`event data of ${event.type} :`, data);
                const session = event.data.object;
                const subscriptionId = session.subscription;
                const subscription = await stripe.subscriptions.retrieve(subscriptionId);
                const userId = subscription.metadata.userId;
                const item = subscription.items.data[0];
                console.log(item);

                const startDate = new Date(item.current_period_start * 1000);
                const endDate = new Date(item.current_period_end * 1000);

                const invoice = await stripe.invoices.retrieve(session.invoice, {
                    expand: ["payment_intent", "charge"],
                });

                const paymentIntent = invoice.payment_intent;
                const charge = paymentIntent?.charges?.data?.[0];
                console.log("ionvoicee : ", invoice)
                const receiptUrl = invoice.hosted_invoice_url;

                console.log("Receipt:", receiptUrl);

                await Subscription.findOneAndUpdate(
                    { userId }, // 🔥 match condition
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

                        // optional but recommended
                        $setOnInsert: {
                            createdAt: new Date(),
                        },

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
                    {
                        upsert: true,   // creates if not exists
                        returnDocument: 'after'
                    }
                );

                await User.findByIdAndUpdate(userId, {
                    plan: 'monthly',
                    isSubscribed: true,          // ← THIS is what /auth/me returns to frontend
                    subscriptionId: subscription.id,
                    customerId: subscription.customer,
                });

                break;
            }

            case "invoice.paid": {
                console.log(`event data of ${event.type} :`, event);
                const userId = data.parent.subscription_details.metadata.userId;

                if (!userId) {
                    console.log("no user id found in metadata");
                    break;
                }

                const invoice = event.data.object;

                const isTrialEnd = data.billing_reason === "subscription_cycle";
                if (!isTrialEnd) break;

                await Subscription.findOneAndUpdate(
                    { userId },
                    {
                        planName: "monthly",
                        subscriptionStatus: "active",
                        paymentStatus: data.status, //"paid",
                        amountPaid: data.amount_paid / 100,
                        startDateOfPlan: new Date(data.lines.data[0].period.start * 1000),
                        endDateOfPlan: new Date(data.lines.data[0].period.end * 1000),
                        nextPaymentDate: new Date(data.lines.data[0].period.end * 1000),
                        $push: {
                            history: {
                                date: new Date(data.lines.data[0].period.start * 1000),
                                invoiceId: data.id,
                                planName: "monthly",
                                amount: data.amount_paid / 100,
                                paymentStatus: data.status, //"paid",
                                receiptUrl: data.hosted_invoice_url,
                            },
                        },
                    }
                );

                await User.findOneAndUpdate({ _id: userId }, {
                    plan: "monthly",
                    isSubscribed: true
                });

                console.log("🔥 ₹24.99 paid in subscription cycle");
                break;
            }

            case "invoice.payment_failed": {
                const invoice = event.data.object;
                console.log(`event data of ${event.type} :`, event);

                // const subscriptionId = invoice.subscription;
                const subscriptionId = invoice.parent.subscription_details.subscription;
                if (!subscriptionId) break;

                const subscription = await stripe.subscriptions.retrieve(subscriptionId);

                // Update Subscription record
                await Subscription.findOneAndUpdate({ subscriptionId },
                    {
                        paymentStatus: "failed",
                        subscriptionStatus: subscription.status, // likely "past_due" or "unpaid"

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
                    }
                );

                // Revoke user access in User model
                const customerId = invoice.customer;
                await User.findOneAndUpdate({ customerId }, {
                    isSubscribed: false
                });

                console.log("Payment failed - access revoked");
                break;
            }

            case "customer.subscription.deleted": {
                console.log(`event data of ${event.type} :`, data);
                const subscription = event.data.object;

                // 1. Update Subscription record
                await Subscription.findOneAndUpdate(
                    { subscriptionId: subscription.id },
                    {
                        subscriptionStatus: "canceled",
                        paymentStatus: "paid", // Last payment was paid
                        endDateOfPlan: new Date(subscription.ended_at * 1000 || Date.now()),
                        nextPaymentDate: null,
                    }
                );

                // 2. Update User record
                const userId = subscription.metadata?.userId;
                const customerId = subscription.customer;

                let user;
                if (userId) {
                    user = await User.findByIdAndUpdate(userId, {
                        subscriptionId: null,
                        isSubscribed: false,
                        plan: 'trialing'
                    }, { new: true });
                } else if (customerId) {
                    user = await User.findOneAndUpdate({ customerId }, {
                        subscriptionId: null,
                        isSubscribed: false,
                        plan: 'trialing'
                    }, { new: true });
                }

                if (user) {
                    console.log(`Subscription canceled and user status updated for user: ${user._id}`);
                } else {
                    console.warn(`Could not find user to update for canceled subscription: ${subscription.id}`);
                }

                break;
            }

            case "payment_intent.payment_failed": {
                const paymentIntent = event.data.object;
                console.log("Payment intent failed:", paymentIntent);
                break;
            }

            case "checkout.session.expired": {
                console.log(" Checkout expired");
                break;
            }

            case "customer.updated": {
                console.log(`event data of ${event.type} :`, event);
                const customer = event.data.object;
                const prev = event.data.previous_attributes;

                const newPm = customer.invoice_settings?.default_payment_method;
                const oldPm = prev?.invoice_settings?.default_payment_method;

                if (!oldPm) {
                    console.log("❌ no change in payment method");
                    break;
                }
                if (!newPm) {
                    console.log("No default PM");
                    break;
                }
                console.log("newPm : ", newPm);
                console.log("oldPm : ", oldPm);

                if (newPm === oldPm) {
                    console.log("No PM change → skipping");
                    break;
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
                break;
            }

            case "payment_intent.succeeded": {
                console.log(`event data of ${event.type} :`, event);
                const paymentIntent = event.data.object;

                const invoiceId = paymentIntent.payment_details?.order_reference;

                if (!invoiceId) {
                    console.log("❌ Not an invoice payment, skipping");
                    break;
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

                break;
            }


            case "payment_method.detached": {
                console.log(`event data of ${event.type} :`, event);
                const customerId = event.data.previous_attributes.customer;
                console.log("customerId : ", customerId)
                if (!customerId) break;
                const paymentMethods = await stripe.paymentMethods.list({
                    customer: customerId,
                    type: "card",
                });
                if (paymentMethods.data.length === 0) {
                    console.log("⚠️ No payment methods left");
                    break;
                }

                const newDefaultPM = paymentMethods.data[0].id;

                console.log("🔄 Switching to backup card:", newDefaultPM);

                // update customer
                await stripe.customers.update(customerId, {
                    invoice_settings: {
                        default_payment_method: newDefaultPM,
                    },
                });

                const subscription = await stripe.subscriptions.list({
                    customer: customerId,
                    status: "active",
                    limit: 1
                });
                console.log("sub", subscription)
                const subscriptionId = subscription.data[0].id;
                await stripe.subscriptions.update(subscriptionId, {
                    default_payment_method: newDefaultPM,
                });

                console.log("✅ Backup card applied");

                break;
            }

            case "payment_method.attached": {
                const pm = event.data.object;
                console.log("✅ New payment method added:", pm);
                break;
            }


            case "customer.subscription.updated": {
                console.log(`event data of ${event.type} :`, event.data.object);
                const subscription = event.data.object;

                const dbSubscription = await Subscription.findOne({ subscriptionId: subscription.id });
                if (!dbSubscription) break;

                // Handle status change to past_due or unpaid
                if (subscription.status === "past_due" || subscription.status === "unpaid") {
                    await User.findOneAndUpdate({ customerId: subscription.customer }, {
                        isSubscribed: false
                    });
                }

                // User scheduled cancel
                if (subscription.cancel_at_period_end) {
                    console.log("📅 Subscription will cancel at period end");

                    await Subscription.findOneAndUpdate(
                        { subscriptionId: subscription.id },
                        {
                            subscriptionStatus: "cancel_at_period_end",
                            nextPaymentDate: null,
                        }
                    );
                }

                // subscription resumed
                if (!subscription.cancel_at_period_end && dbSubscription.subscriptionStatus === "cancel_at_period_end") {
                    console.log("Subscription resumed");
                    await Subscription.findOneAndUpdate(
                        { subscriptionId: subscription.id },
                        {
                            subscriptionStatus: subscription.status,
                            nextPaymentDate: dbSubscription.endDateOfPlan,
                        }
                    );
                }

                // Always sync the subscription status if it's not handled above
                if (subscription.status !== dbSubscription.subscriptionStatus && subscription.status !== "cancel_at_period_end") {
                    await Subscription.findOneAndUpdate(
                        { subscriptionId: subscription.id },
                        { subscriptionStatus: subscription.status }
                    );
                }

                break;
            }

            // case 'invoice.payment_succeeded': {
            //     const invoice = event.data.object;
            //     const customerId = invoice.customer;
            //     const user = await User.findOne({ customerId });
            //     if (!user) break;

            //     const stripeSubscription = await stripe.subscriptions.retrieve(invoice.subscription);

            //     await Subscription.findOneAndUpdate(
            //         { userId: user._id },
            //         {
            //             paymentStatus: 'paid',
            //             subscriptionStatus: stripeSubscription.status,
            //             endDateOfPlan: new Date(stripeSubscription.current_period_end * 1000),
            //             nextPaymentDate: new Date(stripeSubscription.current_period_end * 1000),
            //             $push: {
            //                 history: {
            //                     date: new Date(),
            //                     invoiceId: invoice.id,
            //                     planName: 'monthly',
            //                     amount: invoice.amount_paid / 100,
            //                     paymentStatus: 'paid',
            //                     receiptUrl: invoice.hosted_invoice_url,
            //                 },
            //             },
            //         }
            //     );
            //     break;
            // }

            // case 'invoice.payment_failed': {
            //     const invoice = event.data.object;
            //     const customerId = invoice.customer;
            //     const user = await User.findOne({ customerId });
            //     if (!user) break;

            //     await Subscription.findOneAndUpdate(
            //         { userId: user._id },
            //         { paymentStatus: 'failed', subscriptionStatus: 'past_due' }
            //     );
            //     break;
            // }

            // case 'customer.subscription.deleted': {
            //     const subscription = event.data.object;
            //     const user = await User.findOne({ customerId: subscription.customer });
            //     if (!user) break;

            //     await Subscription.findOneAndUpdate(
            //         { userId: user._id },
            //         { subscriptionStatus: 'canceled', paymentStatus: 'pending' }
            //     );
            //     // Remove subscription — user can no longer access paid features
            //     await User.findByIdAndUpdate(user._id, { plan: 'trialing', isSubscribed: false });
            //     break;
            // }

            default:
                console.log(`Unhandled event: ${event.type}`);
                break;
        }

        res.json({ received: true });
    } catch (error) {
        console.error("❌ Webhook error :-> ", { event: event.type, Type: error.type, Message: error.message });
        res.status(500).json({ message: error.message });
    }
});


export default router;