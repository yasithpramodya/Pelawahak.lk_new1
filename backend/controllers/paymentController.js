import Payment from '../models/Payment.js';
import User from '../models/User.js';
import ProfileUnlock from '../models/ProfileUnlock.js';
import { createStripeCheckoutSession, verifyStripePayment, createPayHerePayment } from '../utils/paymentUtils.js';

/**
 * Create payment for profile unlock
 * POST /api/payments/unlock-profile
 */
export const createUnlockPayment = async (req, res) => {
  try {
    const { unlockedProfileId, gateway = 'stripe' } = req.body;

    // Default price: 500 LKR (~1.5 USD)
    const amount = gateway === 'stripe' ? 1.5 : 500;
    const currency = gateway === 'stripe' ? 'USD' : 'LKR';

    let sessionUrl = null;

    if (gateway === 'stripe') {
      const session = await createStripeCheckoutSession(amount, currency);
      sessionUrl = session.url;
    }

    // Create payment record
    const payment = new Payment({
      userId: req.user.userId,
      paymentType: 'profile_unlock',
      amount,
      currency,
      gateway,
      profileIdUnlocked: unlockedProfileId,
      status: 'pending',
      description: 'Unlock partner profile',
    });

    await payment.save();

    res.status(201).json({
      success: true,
      message: 'Payment session created',
      paymentId: payment._id,
      sessionUrl,
      gateway,
    });
  } catch (error) {
    console.error('Create unlock payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating payment',
    });
  }
};

/**
 * Create payment for subscription
 * POST /api/payments/subscribe
 */
export const createSubscriptionPayment = async (req, res) => {
  try {
    const { planDays = 30, gateway = 'stripe' } = req.body;

    // Pricing: 50 LKR per day (1500 LKR for 30 days)
    const amount = gateway === 'stripe' ? (planDays * 50) / 100 : planDays * 50;
    const currency = gateway === 'stripe' ? 'USD' : 'LKR';

    let sessionUrl = null;
    let paymentData = null;

    if (gateway === 'stripe') {
      const session = await createStripeCheckoutSession(amount, currency);
      sessionUrl = session.url;
    } else if (gateway === 'payhere') {
      // Get user details for PayHere
      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      const orderId = `SUB_${Date.now()}_${req.user.userId}`;
      paymentData = await createPayHerePayment(
        amount,
        orderId,
        user.name || user.email,
        user.email,
        user.phone || ''
      );
    }

    const payment = new Payment({
      userId: req.user.userId,
      paymentType: 'subscription',
      amount,
      currency,
      gateway,
      subscriptionDays: planDays,
      status: 'pending',
      description: `Premium subscription for ${planDays} days`,
    });

    await payment.save();

    res.status(201).json({
      success: true,
      message: 'Subscription payment session created',
      paymentId: payment._id,
      sessionUrl,
      paymentData,
      gateway,
    });
  } catch (error) {
    console.error('Create subscription payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating payment',
    });
  }
};

/**
 * Verify Stripe payment
 * POST /api/payments/verify-stripe
 */
export const verifyStripePaymentHandler = async (req, res) => {
  try {
    const { sessionId } = req.body;

    // Verify with Stripe
    const session = await verifyStripePayment(sessionId);

    if (session.payment_status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment not completed',
      });
    }

    // Find payment record and update
    // In a real app, you'd match based on sessionId stored during creation
    const payment = await Payment.findOne({
      userId: req.user.userId,
      status: 'pending',
    }).sort({ createdAt: -1 });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found',
      });
    }

    // Update payment status
    payment.status = 'completed';
    payment.transactionId = session.payment_intent;
    await payment.save();

    // Apply benefits
    if (payment.paymentType === 'profile_unlock') {
      await ProfileUnlock.updateOne(
        {
          userId: req.user.userId,
          unlockedProfileId: payment.profileIdUnlocked,
        },
        {
          $set: {
            isActive: true,
            unlockedBy: 'payment',
            paymentId: payment._id,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          },
        },
        { upsert: true }
      );
    } else if (payment.paymentType === 'subscription') {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + payment.subscriptionDays);

      await User.findByIdAndUpdate(req.user.userId, {
        isPremium: true,
        premiumExpiresAt: expiresAt,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: payment,
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
    });
  }
};

/**
 * Get payment history
 * GET /api/payments/history
 */
export const getPaymentHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const payments = await Payment.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Payment.countDocuments({ userId: req.user.userId });

    res.status(200).json({
      success: true,
      data: payments,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history',
    });
  }
};

/**
 * PayHere webhook handler
 * POST /api/payments/payhere-webhook
 */
export const payHereWebhook = async (req, res) => {
  try {
    const {
      merchant_id,
      order_id,
      payment_id,
      payhere_amount,
      payhere_currency,
      status_code,
      md5sig,
      custom_1,
      custom_2,
    } = req.body;

    // Verify PayHere signature
    const merchantSecret = process.env.PAYHHERE_MERCHANT_SECRET;
    const localMd5sig = `${merchant_id}${order_id}${payment_id}${payhere_amount}${payhere_currency}${status_code}${merchantSecret}`;

    const crypto = await import('crypto');
    const expectedMd5sig = crypto.default.createHash('md5').update(localMd5sig).digest('hex').toUpperCase();

    if (md5sig !== expectedMd5sig) {
      console.error('PayHere webhook signature verification failed');
      return res.status(400).send('Invalid signature');
    }

    // Find payment record
    const payment = await Payment.findOne({ _id: order_id.split('_')[2] });

    if (!payment) {
      console.error('Payment record not found for order:', order_id);
      return res.status(404).send('Payment not found');
    }

    // Update payment status based on PayHere status
    if (status_code === '2') {
      // Payment completed
      payment.status = 'completed';
      payment.transactionId = payment_id;

      // Apply premium benefits
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + payment.subscriptionDays);

      await User.findByIdAndUpdate(payment.userId, {
        isPremium: true,
        premiumExpiresAt: expiresAt,
      });

      await payment.save();
    } else if (status_code === '-2') {
      // Payment failed
      payment.status = 'failed';
      await payment.save();
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('PayHere webhook error:', error);
    res.status(500).send('Internal server error');
  }
};
      });
    }

    res.status(200).json({
      success: true,
      message: 'Refund processed successfully',
      data: payment,
    });
  } catch (error) {
    console.error('Refund payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing refund',
    });
  }
};
