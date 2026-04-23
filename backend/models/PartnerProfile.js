import mongoose from 'mongoose';

const PartnerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female'],
      required: true,
    },
    religion: {
      type: String,
      enum: ['Buddhist', 'Hindu', 'Muslim', 'Christian', 'Other'],
    },
    location: {
      type: String,
      required: true,
    },
    district: String,
    education: {
      type: String,
      enum: ['High School', 'Diploma', 'Bachelor', 'Master', 'PhD'],
    },
    job: String,
    jobLocation: String,
    bio: String,
    
    // Photos (premium feature)
    photos: [
      {
        url: String,
        publicId: String,
        isPrimary: Boolean,
      },
    ],
    
    // Contact (only for premium users or mutual matches)
    contactNumber: String,
    isContactVisible: {
      type: Boolean,
      default: false,
    },
    
    // Partner preferences
    preferences: {
      ageFrom: Number,
      ageTo: Number,
      preferredLocation: [String],
      preferredReligion: [String],
      preferredEducation: [String],
    },
    
    // Profile visibility
    isActive: {
      type: Boolean,
      default: true,
    },
    
    // Profile completion percentage
    profileCompletion: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('PartnerProfile', PartnerProfileSchema);
