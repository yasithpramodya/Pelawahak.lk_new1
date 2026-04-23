import PartnerProfile from '../models/PartnerProfile.js';
import Interest from '../models/Interest.js';
import ProfileUnlock from '../models/ProfileUnlock.js';

/**
 * Create or update partner profile
 * POST/PUT /api/partners/profile
 */
export const createOrUpdateProfile = async (req, res) => {
  try {
    const {
      age,
      gender,
      religion,
      location,
      district,
      education,
      job,
      jobLocation,
      bio,
      contactNumber,
      preferences,
    } = req.body;

    let profile = await PartnerProfile.findOne({ userId: req.user.userId });

    if (!profile) {
      // Create new profile
      profile = new PartnerProfile({
        userId: req.user.userId,
        age,
        gender,
        religion,
        location,
        district,
        education,
        job,
        jobLocation,
        bio,
        contactNumber,
        preferences,
      });
    } else {
      // Update existing profile
      profile.age = age || profile.age;
      profile.gender = gender || profile.gender;
      profile.religion = religion || profile.religion;
      profile.location = location || profile.location;
      profile.district = district || profile.district;
      profile.education = education || profile.education;
      profile.job = job || profile.job;
      profile.jobLocation = jobLocation || profile.jobLocation;
      profile.bio = bio || profile.bio;
      profile.contactNumber = contactNumber || profile.contactNumber;
      if (preferences) profile.preferences = preferences;
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Partner profile saved successfully',
      data: profile,
    });
  } catch (error) {
    console.error('Profile creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating/updating profile',
    });
  }
};

/**
 * Get partner profile by profile ID
 * GET /api/partners/:profileId
 */
export const getPartnerProfile = async (req, res) => {
  try {
    const { profileId } = req.params;

    const profile = await PartnerProfile.findById(profileId).populate('userId', 'name age profileImage');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    // Check if user has access to full profile
    let isUnlocked = false;
    const unlock = await ProfileUnlock.findOne({
      userId: req.user.userId,
      unlockedProfileId: profileId,
      isActive: true,
    });

    if (unlock) {
      isUnlocked = true;
    }

    // If not unlocked and not premium, hide sensitive info
    let responseData = profile.toObject();
    if (!isUnlocked && !req.user.isPremium && req.user.userId !== profile.userId.toString()) {
      responseData.contactNumber = null;
      responseData.photos = responseData.photos.filter((p) => p.isPrimary);
    }

    res.status(200).json({
      success: true,
      isUnlocked,
      data: responseData,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
    });
  }
};

/**
 * Search partner profiles with filters
 * GET /api/partners/search?age=&location=&education=
 */
export const searchProfiles = async (req, res) => {
  try {
    const { age, location, religion, education, gender, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = { isActive: true };

    if (age) filter.age = age;
    if (location) filter.location = new RegExp(location, 'i');
    if (religion) filter.religion = religion;
    if (education) filter.education = education;
    if (gender) filter.gender = gender;

    //  Exclude current user
    const userProfile = await PartnerProfile.findOne({ userId: req.user.userId });
    if (userProfile) {
      filter._id = { $ne: userProfile._id };
    }

    const skip = (page - 1) * limit;

    const profiles = await PartnerProfile.find(filter)
      .select('-contactNumber')
      .populate('userId', 'name age profileImage')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await PartnerProfile.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: profiles,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Search profiles error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching profiles',
    });
  }
};

/**
 * Get my partner profile
 * GET /api/partners/my-profile
 */
export const getMyProfile = async (req, res) => {
  try {
    const profile = await PartnerProfile.findOne({ userId: req.user.userId }).populate(
      'userId',
      'name email profileImage'
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error('Get my profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your profile',
    });
  }
};

/**
 * Add photos to profile
 * POST /api/partners/add-photo
 */
export const addPhoto = async (req, res) => {
  try {
    const { imageUrl, isPrimary } = req.body;

    const profile = await PartnerProfile.findOne({ userId: req.user.userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    // Add photo
    profile.photos.push({
      url: imageUrl,
      isPrimary: isPrimary || false,
    });

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Photo added successfully',
      data: profile,
    });
  } catch (error) {
    console.error('Add photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding photo',
    });
  }
};
