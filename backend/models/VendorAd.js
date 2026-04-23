import mongoose from 'mongoose';

const VendorAdSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: [
        'Wedding Cars',
        'Photography/Videography',
        'Wedding Dress',
        'Makeup Artist',
        'Catering',
        'Wedding Halls',
        'Decorations',
        'Other',
      ],
      required: true,
    },
    
    // Pricing & Packages
    basePriceFrom: Number,
    basePriceTo: Number,
    currency: {
      type: String,
      default: 'LKR',
    },
    packages: [
      {
        name: String,
        price: Number,
        description: String,
        features: [String],
      },
    ],
    
    // Gallery
    images: [
      {
        url: String,
        publicId: String,
        isPrimary: Boolean,
      },
    ],
    
    // Location
    location: String,
    district: String,
    whatsappNumber: String,
    phoneNumber: String,
    
    // Status
    isApproved: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    featuredUntil: Date,
    
    // Metrics
    views: {
      type: Number,
      default: 0,
    },
    bookingRequests: [
      {
        userId: mongoose.Schema.Types.ObjectId,
        eventDate: Date,
        guestCount: Number,
        message: String,
        status: {
          type: String,
          enum: ['pending', 'accepted', 'rejected'],
          default: 'pending',
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    
    // Reviews
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
    
    // Is free or paid ad
    isFreeAd: {
      type: Boolean,
      default: true,
    },
    boostPrice: Number,
  },
  { timestamps: true }
);

export default mongoose.model('VendorAd', VendorAdSchema);
