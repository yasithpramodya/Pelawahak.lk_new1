import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    paymentType: {
      type: String,
      enum: ['profile_unlock', 'subscription', 'ad_boost'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'LKR',
    },
    
    // Payment gateway
    gateway: {
      type: String,
      enum: ['stripe', 'payhhere'],
      required: true,
    },
    
    // Related to payment
    profileIdUnlocked: mongoose.Schema.Types.ObjectId, // For unlock payments
    adIdBoosted: mongoose.Schema.Types.ObjectId, // For ad boost payments
    subscriptionDays: Number, // For subscription payments
    
    // Payment details
    transactionId: String,
    paymentMethodId: String,
    receiptUrl: String,
    
    // Status
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    
    // Metadata
    description: String,
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

export default mongoose.model('Payment', PaymentSchema);
