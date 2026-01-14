const express = require('express');
const router = express.Router();
const { createBid, getBidsByGigId, hireFreelancer, getMyBids } = require('../controllers/bidController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, createBid);
router.get('/my', protect, getMyBids); // Must be before /:gigId
router.get('/:gigId', protect, getBidsByGigId);
router.patch('/:bidId/hire', protect, hireFreelancer);

module.exports = router;
