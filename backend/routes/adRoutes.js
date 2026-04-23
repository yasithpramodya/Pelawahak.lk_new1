import express from 'express';
import {
  createAd,
  getMyAds,
  getAdById,
  getAllAds,
  updateAd,
  deleteAd,
  boostAd,
  requestBooking,
} from '../controllers/adController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Create ad (vendor only)
router.post('/create', protect, authorize('vendor'), createAd);

// Get all ads (marketplace - public-ish)
router.get('/', getAllAds);

// Get my ads (vendor) - must be BEFORE /:adId to avoid route collision
router.get('/my-ads', protect, getMyAds);

// Get single ad
router.get('/:adId', getAdById);

// Update ad (vendor)
router.put('/:adId', protect, authorize('vendor'), updateAd);

// Delete ad (vendor)
router.delete('/:adId', protect, authorize('vendor'), deleteAd);

// Boost ad (vendor)
router.post('/:adId/boost', protect, authorize('vendor'), boostAd);

// Request booking
router.post('/:adId/book', protect, requestBooking);

export default router;
