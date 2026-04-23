import express from 'express';
import {
  createOrUpdateProfile,
  getPartnerProfile,
  searchProfiles,
  getMyProfile,
  addPhoto,
} from '../controllers/partnerController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Create/update partner profile
router.post('/profile', protect, createOrUpdateProfile);

// Get my profile
router.get('/my-profile', protect, getMyProfile);

// Get partner profile by ID
router.get('/view/:profileId', protect, getPartnerProfile);

// Search profiles
router.get('/search', protect, searchProfiles);

// Add photo
router.post('/add-photo', protect, addPhoto);

export default router;
