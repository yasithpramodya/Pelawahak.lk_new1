import express from 'express';
import {
  getAllUsers,
  deactivateUser,
  getPendingAds,
  approveAd,
  rejectAd,
  getPaymentStats,
  getPlatformStats,
  deleteContent,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, authorize('admin'));

// Users
router.get('/users', getAllUsers);
router.put('/users/:userId/deactivate', deactivateUser);

// Ads
router.get('/ads/pending', getPendingAds);
router.put('/ads/:adId/approve', approveAd);
router.put('/ads/:adId/reject', rejectAd);

// Payments
router.get('/payments/stats', getPaymentStats);

// Platform stats
router.get('/stats', getPlatformStats);

// Delete content
router.delete('/content/:type/:id', deleteContent);

export default router;
