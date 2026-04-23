import mongoose from 'mongoose';

const ProfileUnlockSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    unlockedProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PartnerProfile',
      required: true,
    },
    
    // How unlocked
    unlockedBy: {
      type: String,
      enum: ['payment', 'mutual_interest'],
      required: true,
    },
    
    // Payment reference
    paymentId: mongoose.Schema.Types.ObjectId,
    
    // Expiry for paid unlocks
    expiresAt: Date,
    
    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Compound index to prevent duplicate unlocks
ProfileUnlockSchema.index({ userId: 1, unlockedProfileId: 1 }, { unique: true });

export default mongoose.model('ProfileUnlock', ProfileUnlockSchema);
