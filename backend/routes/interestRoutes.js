import express from 'express';
import {
  sendInterest,
  getReceivedInterests,
  getSentInterests,
  acceptInterest,
  rejectInterest,
  getMutualMatches,
} from '../controllers/interestController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Send interest
router.post('/send', protect, sendInterest);

// Get received interests
router.get('/received', protect, getReceivedInterests);

// Get sent interests
router.get('/sent', protect, getSentInterests);

// Accept interest
router.post('/:interestId/accept', protect, acceptInterest);

// Reject interest
router.post('/:interestId/reject', protect, rejectInterest);

// Get mutual matches
router.get('/matches', protect, getMutualMatches);

export default router;
