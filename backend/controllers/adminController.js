import User from '../models/User.js';
import VendorAd from '../models/VendorAd.js';
import Payment from '../models/Payment.js';
import PartnerProfile from '../models/PartnerProfile.js';

/**
 * Get all users (admin)
 * GET /api/admin/users
 */
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (role) filter.role = role;

    const users = await User.find(filter)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
    });
  }
};

/**
 * Deactivate user
 * PUT /api/admin/users/:userId/deactivate
 */
export const deactivateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully',
      data: user,
    });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating user',
    });
  }
};

/**
 * Get all vendor ads (admin) - pending approval
 * GET /api/admin/ads/pending
 */
export const getPendingAds = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const ads = await VendorAd.find({ isApproved: false })
      .populate('vendorId', 'name businessName email')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await VendorAd.countDocuments({ isApproved: false });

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
    console.error('Get pending ads error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching pending ads',
    });
  }
};

/**
 * Approve vendor ad
 * PUT /api/admin/ads/:adId/approve
 */
export const approveAd = async (req, res) => {
  try {
    const { adId } = req.params;

    const ad = await VendorAd.findByIdAndUpdate(
      adId,
      { isApproved: true },
      { new: true }
    );

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Ad approved successfully',
      data: ad,
    });
  } catch (error) {
    console.error('Approve ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving ad',
    });
  }
};

/**
 * Reject vendor ad
 * PUT /api/admin/ads/:adId/reject
 */
export const rejectAd = async (req, res) => {
  try {
    const { adId } = req.params;

    const ad = await VendorAd.findByIdAndDelete(adId);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Ad rejected and deleted',
    });
  } catch (error) {
    console.error('Reject ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting ad',
    });
  }
};

/**
 * Get payment statistics (admin)
 * GET /api/admin/payments/stats
 */
export const getPaymentStats = async (req, res) => {
  try {
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const paymentsByType = await Payment.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$paymentType',
          count: { $sum: 1 },
          total: { $sum: '$amount' },
        },
      },
    ]);

    const recentPayments = await Payment.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('userId', 'name email');

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: totalRevenue[0]?.total || 0,
        paymentsByType,
        recentPayments,
      },
    });
  } catch (error) {
    console.error('Get payment stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment statistics',
    });
  }
};

/**
 * Get platform statistics (admin)
 * GET /api/admin/stats
 */
export const getPlatformStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalVendors = await User.countDocuments({ role: 'vendor' });
    const totalPartnerProfiles = await PartnerProfile.countDocuments();
    const totalAds = await VendorAd.countDocuments({ isApproved: true });
    const pendingAds = await VendorAd.countDocuments({ isApproved: false });
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const activePremiumUsers = await User.countDocuments({ isPremium: true });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalVendors,
        totalPartnerProfiles,
        totalAds,
        pendingAds,
        activePremiumUsers,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching platform statistics',
    });
  }
};

/**
 * Delete inappropriate content
 * DELETE /api/admin/content/:type/:id
 */
export const deleteContent = async (req, res) => {
  try {
    const { type, id } = req.params;

    let result;

    if (type === 'ad') {
      result = await VendorAd.findByIdAndDelete(id);
    } else if (type === 'profile') {
      result = await PartnerProfile.findByIdAndDelete(id);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid content type',
      });
    }

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Content not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Content deleted successfully',
    });
  } catch (error) {
    console.error('Delete content error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting content',
    });
  }
};
