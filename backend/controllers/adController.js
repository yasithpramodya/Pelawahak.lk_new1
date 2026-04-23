import VendorAd from '../models/VendorAd.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';

/**
 * Create a new vendor ad
 * POST /api/ads/create
 */
export const createAd = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      basePriceFrom,
      basePriceTo,
      packages,
      location,
      district,
      whatsappNumber,
      phoneNumber,
      images,
    } = req.body;

    // Check if vendor has reached free ad limit
    const user = await User.findById(req.user.userId);
    const freeAdsCount = await VendorAd.countDocuments({
      vendorId: req.user.userId,
      isFreeAd: true,
    });

    if (freeAdsCount >= 3 && !user.isPremium) {
      return res.status(400).json({
        success: false,
        message: 'You have reached the free ad limit (3 ads). Please upgrade to premium or delete an existing ad.',
      });
    }

    // Create ad
    const ad = new VendorAd({
      vendorId: req.user.userId,
      title,
      description,
      category,
      basePriceFrom,
      basePriceTo,
      packages,
      location,
      district,
      whatsappNumber,
      phoneNumber,
      images,
      isFreeAd: freeAdsCount < 3,
    });

    await ad.save();

    // Increment vendor ads count
    await User.findByIdAndUpdate(req.user.userId, {
      $inc: { vendorAdsCount: 1 },
    });

    res.status(201).json({
      success: true,
      message: 'Ad created successfully',
      data: ad,
    });
  } catch (error) {
    console.error('Create ad error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Error creating ad',
    });
  }
};

/**
 * Get all ads from vendor
 * GET /api/ads/my-ads
 */
export const getMyAds = async (req, res) => {
  try {
    const ads = await VendorAd.find({ vendorId: req.user.userId }).sort({
      createdAt: -1,
    });

    // Calculate stats from all ads
    const stats = {
      totalViews: ads.reduce((sum, ad) => sum + (ad.views || 0), 0),
      totalBookings: ads.reduce((sum, ad) => sum + (ad.bookingRequests?.length || 0), 0),
      totalRevenue: ads.reduce((sum, ad) => {
        const acceptedBookings = ad.bookingRequests?.filter(b => b.status === 'accepted').length || 0;
        return sum + (acceptedBookings * (ad.basePriceFrom || 0));
      }, 0),
    };

    res.status(200).json({
      success: true,
      data: ads,
      stats: stats,
    });
  } catch (error) {
    console.error('Get my ads error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching ads',
    });
  }
};

/**
 * Get single ad by ID
 * GET /api/ads/:adId
 */
export const getAdById = async (req, res) => {
  try {
    const { adId } = req.params;

    const ad = await VendorAd.findById(adId).populate('vendorId', 'name businessName phone whatsappNumber');

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found',
      });
    }

    // Increment views
    ad.views += 1;
    await ad.save();

    res.status(200).json({
      success: true,
      data: ad,
    });
  } catch (error) {
    console.error('Get ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching ad',
    });
  }
};

/**
 * Get all ads with filters (marketplace)
 * GET /api/ads?category=&location=&page=1&limit=10
 */
export const getAllAds = async (req, res) => {
  try {
    const { category, location, page = 1, limit = 12, sortBy = 'newest' } = req.query;

    const filter = { isApproved: true, isActive: true };

    if (category) filter.category = category;
    if (location) filter.location = new RegExp(location, 'i');

    const skip = (page - 1) * limit;

    let sortOption = { createdAt: -1 };
    if (sortBy === 'popular') sortOption = { views: -1 };
    if (sortBy === 'rating') sortOption = { averageRating: -1 };
    if (sortBy === 'featured') {
      filter.isFeatured = true;
      sortOption = { featuredUntil: -1 };
    }

    const ads = await VendorAd.find(filter)
      .populate('vendorId', 'name businessName profileImage phone')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await VendorAd.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: ads,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get all ads error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching ads',
    });
  }
};

/**
 * Update ad
 * PUT /api/ads/:adId
 */
export const updateAd = async (req, res) => {
  try {
    const { adId } = req.params;
    const { title, description, basePriceFrom, basePriceTo, packages, images } = req.body;

    const ad = await VendorAd.findById(adId);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found',
      });
    }

    // Check authorization
    if (ad.vendorId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this ad',
      });
    }

    // Update fields
    ad.title = title || ad.title;
    ad.description = description || ad.description;
    ad.basePriceFrom = basePriceFrom || ad.basePriceFrom;
    ad.basePriceTo = basePriceTo || ad.basePriceTo;
    if (packages) ad.packages = packages;
    if (images) ad.images = images;

    await ad.save();

    res.status(200).json({
      success: true,
      message: 'Ad updated successfully',
      data: ad,
    });
  } catch (error) {
    console.error('Update ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating ad',
    });
  }
};

/**
 * Delete ad
 * DELETE /api/ads/:adId
 */
export const deleteAd = async (req, res) => {
  try {
    const { adId } = req.params;

    const ad = await VendorAd.findById(adId);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found',
      });
    }

    // Check authorization
    if (ad.vendorId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this ad',
      });
    }

    await VendorAd.findByIdAndDelete(adId);

    // Decrement vendor ads count
    await User.findByIdAndUpdate(req.user.userId, {
      $inc: { vendorAdsCount: -1 },
    });

    res.status(200).json({
      success: true,
      message: 'Ad deleted successfully',
    });
  } catch (error) {
    console.error('Delete ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting ad',
    });
  }
};

/**
 * Boost ad (feature it)
 * POST /api/ads/:adId/boost
 */
export const boostAd = async (req, res) => {
  try {
    const { adId } = req.params;
    const { days = 7 } = req.body;

    const ad = await VendorAd.findById(adId);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found',
      });
    }

    // Check authorization
    if (ad.vendorId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to boost this ad',
      });
    }

    // Calculate boost price (500 LKR per day)
    const boostPrice = 500 * days;

    // Create payment for boost
    // This should be handled by payment controller
    // For now, just mark as featured

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    ad.isFeatured = true;
    ad.featuredUntil = futureDate;
    await ad.save();

    res.status(200).json({
      success: true,
      message: 'Ad boost request made. Proceed to payment.',
      boostPrice,
      data: ad,
    });
  } catch (error) {
    console.error('Boost ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Error boosting ad',
    });
  }
};

/**
 * Request a booking
 * POST /api/ads/:adId/book
 */
export const requestBooking = async (req, res) => {
  try {
    const { adId } = req.params;
    const { eventDate, guestCount, message } = req.body;

    const ad = await VendorAd.findById(adId);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found',
      });
    }

    // Add booking request
    ad.bookingRequests.push({
      userId: req.user.userId,
      eventDate,
      guestCount,
      message,
      status: 'pending',
    });

    await ad.save();

    res.status(201).json({
      success: true,
      message: 'Booking request sent successfully',
      data: ad,
    });
  } catch (error) {
    console.error('Request booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error requesting booking',
    });
  }
};
