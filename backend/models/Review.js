import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    adId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VendorAd',
      required: true,
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // Review
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: String,
    
    // Review categories
    deliveryQuality: Number,
    priceValue: Number,
    communication: Number,
  },
  { timestamps: true }
);

export default mongoose.model('Review', ReviewSchema);
