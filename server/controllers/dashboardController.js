const Gig = require('../models/Gig');
const Bid = require('../models/Bid');

// @desc    Get dashboard stats
// @route   GET /api/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // As Client
    const gigsPosted = await Gig.countDocuments({ ownerId: userId });
    const gigsAssigned = await Gig.countDocuments({ ownerId: userId, status: 'assigned' });

    // As Freelancer
    const bidsSubmitted = await Bid.countDocuments({ freelancerId: userId });
    const bidsHired = await Bid.countDocuments({ freelancerId: userId, status: 'hired' });

    res.status(200).json({
      client: {
        gigsPosted,
        gigsAssigned
      },
      freelancer: {
        bidsSubmitted,
        bidsHired
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};



