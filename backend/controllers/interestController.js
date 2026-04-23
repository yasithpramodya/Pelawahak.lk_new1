import Interest from '../models/Interest.js';
import ProfileUnlock from '../models/ProfileUnlock.js';
import User from '../models/User.js';

/**
 * Send interest to a profile
 * POST /api/interests/send
 */
export const sendInterest = async (req, res) => {
  try {
    const { receiverId } = req.body;

    // Check if already sent interest
    const existingInterest = await Interest.findOne({
      senderId: req.user.userId,
      receiverId,
    });

    if (existingInterest) {
      return res.status(400).json({
        success: false,
        message: 'You have already sent interest to this user',
      });
    }

    // Create interest
    const interest = new Interest({
      senderId: req.user.userId,
      receiverId,
      status: 'pending',
    });

    await interest.save();

    // Check for mutual interest
    const mutualInterest = await Interest.findOne({
      senderId: receiverId,
      receiverId: req.user.userId,
      status: 'pending',
    });

    if (mutualInterest) {
      // Update both to accepted
      interest.status = 'accepted';
      interest.isMutual = true;
      interest.matchedAt = new Date();
      
      mutualInterest.status = 'accepted';
      mutualInterest.isMutual = true;
      mutualInterest.matchedAt = new Date();

      await interest.save();
      await mutualInterest.save();

      // Auto-unlock profiles for both users
      await ProfileUnlock.updateOne(
        { userId: req.user.userId, unlockedProfileId: receiverId },
        { isActive: true, unlockedBy: 'mutual_interest' },
        { upsert: true }
      );

      await ProfileUnlock.updateOne(
        { userId: receiverId, unlockedProfileId: req.user.userId },
        { isActive: true, unlockedBy: 'mutual_interest' },
        { upsert: true }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Interest sent successfully',
      isMutual: interest.isMutual,
      data: interest,
    });
  } catch (error) {
    console.error('Send interest error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending interest',
    });
  }
};

/**
 * Get received interests
 * GET /api/interests/received
 */
export const getReceivedInterests = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const interests = await Interest.find({
      receiverId: req.user.userId,
      status: 'pending',
    })
      .populate('senderId', 'name profileImage')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Interest.countDocuments({
      receiverId: req.user.userId,
      status: 'pending',
    });

    res.status(200).json({
      success: true,
      data: interests,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get received interests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching received interests',
    });
  }
};

/**
 * Get sent interests
 * GET /api/interests/sent
 */
export const getSentInterests = async (req, res) => {
  try {
    const interests = await Interest.find({
      senderId: req.user.userId,
    })
      .populate('receiverId', 'name profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: interests,
    });
  } catch (error) {
    console.error('Get sent interests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sent interests',
    });
  }
};

/**
 * Accept interest
 * POST /api/interests/:interestId/accept
 */
export const acceptInterest = async (req, res) => {
  try {
    const { interestId } = req.params;

    const interest = await Interest.findById(interestId);

    if (!interest) {
      return res.status(404).json({
        success: false,
        message: 'Interest not found',
      });
    }

    // Check if user is receiver
    if (interest.receiverId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to accept this interest',
      });
    }

    interest.status = 'accepted';

    // Check if sender also sent interest (mutual)
    const senderInterest = await Interest.findOne({
      senderId: interest.receiverId,
      receiverId: interest.senderId,
    });

    if (senderInterest && senderInterest.status === 'accepted') {
      interest.isMutual = true;
      interest.matchedAt = new Date();
    }

    await interest.save();

    // Auto-unlock profile if mutual
    if (interest.isMutual) {
      await ProfileUnlock.updateOne(
        { userId: req.user.userId, unlockedProfileId: interest.senderId },
        { $set: { isActive: true, unlockedBy: 'mutual_interest' } },
        { upsert: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Interest accepted successfully',
      isMutual: interest.isMutual,
      data: interest,
    });
  } catch (error) {
    console.error('Accept interest error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting interest',
    });
  }
};

/**
 * Reject interest
 * POST /api/interests/:interestId/reject
 */
export const rejectInterest = async (req, res) => {
  try {
    const { interestId } = req.params;

    const interest = await Interest.findById(interestId);

    if (!interest) {
      return res.status(404).json({
        success: false,
        message: 'Interest not found',
      });
    }

    interest.status = 'rejected';
    await interest.save();

    res.status(200).json({
      success: true,
      message: 'Interest rejected',
      data: interest,
    });
  } catch (error) {
    console.error('Reject interest error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting interest',
    });
  }
};

/**
 * Get mutual matches
 * GET /api/interests/matches
 */
export const getMutualMatches = async (req, res) => {
  try {
    const interests = await Interest.find({
      $or: [{ senderId: req.user.userId }, { receiverId: req.user.userId }],
      isMutual: true,
      status: 'accepted',
    })
      .populate('senderId', 'name profileImage')
      .populate('receiverId', 'name profileImage')
      .sort({ matchedAt: -1 });

    res.status(200).json({
      success: true,
      data: interests,
    });
  } catch (error) {
    console.error('Get mutual matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching mutual matches',
    });
  }
};
