const mongoose = require('mongoose');
const Bid = require('../models/Bid');
const Gig = require('../models/Gig');
const Notification = require('../models/Notification');

// @desc    Create a bid
// @route   POST /api/bids
// @access  Private
exports.createBid = async (req, res) => {
  try {
    const { gigId, message, price } = req.body;

    const gig = await Gig.findById(gigId);
    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.status !== 'open') {
      return res.status(400).json({ message: 'Gig is not open for bidding' });
    }

    // Prevent owner from bidding
    if (gig.ownerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot bid on your own gig' });
    }

    // Check if already bid
    const existingBid = await Bid.findOne({ gigId, freelancerId: req.user._id });
    if (existingBid) {
      return res.status(400).json({ message: 'You have already bid on this gig' });
    }

    const bid = await Bid.create({
      gigId,
      freelancerId: req.user._id,
      message,
      price
    });

    // Populate freelancer info for the owner to see
    await bid.populate('freelancerId', 'name email');

    const io = req.app.get('io');
    if (io) {
        // Notify the gig owner
        io.to(gig.ownerId.toString()).emit('bid_placed', bid);
        
        // Also emit a general event for the specific gig room (if we implemented rooms) 
        // or just broadcast to update UI for anyone viewing that gig
        io.emit(`gig_bids_${gigId}`, bid); 
    }

    res.status(201).json(bid);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get bids for a gig
// @route   GET /api/bids/:gigId
// @access  Private (Owner only)
exports.getBidsByGigId = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.gigId);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.ownerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view bids for this gig' });
    }

    const bids = await Bid.find({ gigId: req.params.gigId })
      .populate('freelancerId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(bids);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Hire a freelancer (Atomic Transaction)
// @route   PATCH /api/bids/:bidId/hire
// @access  Private (Owner only)
exports.hireFreelancer = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const bidId = req.params.bidId;
        const bid = await Bid.findById(bidId).session(session);

        if (!bid) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Bid not found' });
        }

        const gig = await Gig.findById(bid.gigId).session(session);
        if (!gig) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Gig not found' });
        }

        // Verify owner
        if (gig.ownerId.toString() !== req.user._id.toString()) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ message: 'Not authorized to hire for this gig' });
        }

        if (gig.status !== 'open') {
             await session.abortTransaction();
             session.endSession();
             return res.status(400).json({ message: 'Gig is already assigned' });
        }

        // 1. Update Gig status
        gig.status = 'assigned';
        await gig.save({ session });

        // 2. Update Winning Bid status
        bid.status = 'hired';
        await bid.save({ session });

        // 3. Reject other bids
        await Bid.updateMany(
            { gigId: gig._id, _id: { $ne: bid._id }, status: 'pending' },
            { status: 'rejected' },
            { session }
        );

        // 4. Create Notification
        await Notification.create([{
            userId: bid.freelancerId,
            gigId: gig._id,
            message: `You have been hired for ${gig.title}`,
            isRead: false
        }], { session });

        await session.commitTransaction();
        session.endSession();

        // Emit Socket Event
        const io = req.app.get('io');
        if (io) {
             io.to(bid.freelancerId.toString()).emit('notification', {
                message: `You have been hired for ${gig.title}`,
                gigId: gig._id
            });
        }

        res.status(200).json({ message: 'Freelancer hired successfully', bid });

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.error(error);
        res.status(500).json({ message: 'Transaction failed', error: error.message });
    }
};

// @desc    Get my bids (Freelancer)
// @route   GET /api/bids/my
// @access  Private
exports.getMyBids = async (req, res) => {
    try {
        const bids = await Bid.find({ freelancerId: req.user._id })
            .populate('gigId', 'title status ownerId')
            .sort({ createdAt: -1 });
        
        res.status(200).json(bids);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
