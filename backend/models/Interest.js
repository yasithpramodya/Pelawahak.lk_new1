import mongoose from 'mongoose';

const InterestSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // Status: pending (sender sent), accepted (mutual), rejected
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    
    // Mutual interests
    isMutual: {
      type: Boolean,
      default: false,
    },
    
    // For tracking mutual matches
    matchedAt: Date,
  },
  { timestamps: true }
);

// Compound index to prevent duplicate interests
InterestSchema.index({ senderId: 1, receiverId: 1 }, { unique: true });

export default mongoose.model('Interest', InterestSchema);
