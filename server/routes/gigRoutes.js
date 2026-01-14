const express = require('express');
const router = express.Router();
const { getGigs, getGig, createGig, getMyGigs } = require('../controllers/gigController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', getGigs);
router.post('/', protect, createGig);
router.get('/my', protect, getMyGigs); // Must be before /:id
router.get('/:id', getGig);

module.exports = router;
