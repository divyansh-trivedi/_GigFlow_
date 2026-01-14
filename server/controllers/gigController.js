make const Gig = require('../models/Gig');

// @desc    Get all gigs
// @route   GET /api/gigs
// @access  Public
exports.getGigs = async (req, res) => {
  try {
    const { search, minBudget, maxBudget, status } = req.query;

    let query = {};

    // Default to 'open' if not specified, but allow overriding (e.g. for potential future uses)
    // Requirement says "Browse all OPEN gigs", so main list should be open.
    if (status) {
        query.status = status;
    } else {
        query.status = 'open';
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    if (minBudget || maxBudget) {
      query.budget = {};
      if (minBudget) query.budget.$gte = Number(minBudget);
      if (maxBudget) query.budget.$lte = Number(maxBudget);
    }

    const gigs = await Gig.find(query)
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(gigs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get single gig
// @route   GET /api/gigs/:id
// @access  Public
exports.getGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id).populate('ownerId', 'name email');

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    res.status(200).json(gig);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a gig
// @route   POST /api/gigs
// @access  Private
exports.createGig = async (req, res) => {
  try {
    const { title, description, budget } = req.body;

    if (!title || !description || !budget) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const gig = await Gig.create({
      title,
      description,
      budget,
      ownerId: req.user._id,
      status: 'open'
    });

    // Populate owner info before emitting
    await gig.populate('ownerId', 'name email');

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    if (io) {
      io.emit('gig_created', gig);
    }

    res.status(201).json(gig);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get current user's gigs
// @route   GET /api/gigs/my_gigs_list  <-- Note: "my" might conflict with :id if not careful with route order
// @access  Private
exports.getMyGigs = async (req, res) => {
  try {
    const gigs = await Gig.find({ ownerId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(gigs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};
