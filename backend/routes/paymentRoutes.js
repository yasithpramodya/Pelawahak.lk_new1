import express from 'express';
import {
  createUnlockPayment,
  createSubscriptionPayment,
  verifyStripePaymentHandler,
  getPaymentHistory,
  refundPayment,
  payHereWebhook,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// PayHere webhook (no auth required)
router.post('/payhere-webhook', payHereWebhook);

// Create unlock payment
router.post('/unlock-profile', protect, createUnlockPayment);

// Create subscription payment
router.post('/subscribe', protect, createSubscriptionPayment);

// Verify Stripe payment
router.post('/verify-stripe', protect, verifyStripePaymentHandler);

// Get payment history
router.get('/history', protect, getPaymentHistory);

// Refund payment
router.post('/:paymentId/refund', protect, refundPayment);

export default router;
