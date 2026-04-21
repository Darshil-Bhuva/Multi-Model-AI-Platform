import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    customerId: String,
    subscriptionId: String,

    planName: {
        type: String,
        enum: ["trialing", "monthly"],
        default: "trial",
    },

    amountPaid: Number,

    currency: {
        type: String,
        default: "USD",
    },

    startDateOfPlan: Date,
    endDateOfPlan: Date,
    nextPaymentDate: Date,

    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending",
    },

    subscriptionStatus: {
        type: String,
        enum: ["trialing", "active", "past_due", "canceled", "cancel_at_period_end", "unpaid", "incomplete", "incomplete_expired"],
        default: "trialing",
    },

    // 🔥 SIMPLE HISTORY ARRAY
    history: [
        {
            date: Date,
            invoiceId: String,
            planName: String,
            amount: Number,
            paymentStatus: String,
            receiptUrl: String,
        },
    ],

}, { timestamps: true });

export default mongoose.model("Subscription", subscriptionSchema);