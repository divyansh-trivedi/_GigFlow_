import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-toastify';
import { DollarSign, Clock, User, Briefcase, CheckCircle, XCircle, ArrowLeft, Send, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

const GigDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [gig, setGig] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Bid Form State
  const [bidPrice, setBidPrice] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Hiring Modal State
  const [selectedBid, setSelectedBid] = useState(null);
  const [showHireModal, setShowHireModal] = useState(false);
  const [hiring, setHiring] = useState(false);

  useEffect(() => {
    fetchGigDetails();
  }, [id]);

  useEffect(() => {
    if (gig && user && gig.ownerId._id === user._id) {
      fetchBids();
    }
  }, [gig, user]);

  // Real-time Bids Update
  useEffect(() => {
    if (socket && id) {
        // Listen for new bids on this specific gig
        const eventName = `gig_bids_${id}`;
        
        const handleNewBid = (newBid) => {
            // Only add if user is owner (since only owners see bids list)
            // Or if we want to update a "Bid Count" for everyone
            if (user && gig && user._id === gig.ownerId._id) {
                setBids(prev => [newBid, ...prev]);
                toast.info(`New bid received from ${newBid.freelancerId.name}`);
            }
        };

        socket.on(eventName, handleNewBid);

        return () => {
            socket.off(eventName, handleNewBid);
        };
    }
  }, [socket, id, user, gig]);

  const fetchGigDetails = async () => {
    try {
      const { data } = await api.get(`/gigs/${id}`);
      setGig(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load gig details');
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async () => {
    try {
      const { data } = await api.get(`/bids/${id}`);
      setBids(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!user) {
        toast.info('Please login to place a bid');
        navigate('/login');
        return;
    }
    setSubmitting(true);
    try {
      await api.post('/bids', {
        gigId: id,
        price: Number(bidPrice),
        message: bidMessage
      });
      toast.success('Bid placed successfully!');
      setBidPrice('');
      setBidMessage('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place bid');
    } finally {
      setSubmitting(false);
    }
  };

  const initiateHire = (bid) => {
      setSelectedBid(bid);
      setShowHireModal(true);
  };

  const confirmHire = async () => {
    if (!selectedBid) return;
    
    setHiring(true);
    try {
      await api.patch(`/bids/${selectedBid._id}/hire`);
      toast.success('Freelancer hired successfully!');
      setShowHireModal(false);
      setSelectedBid(null);
      // Refresh data
      fetchGigDetails();
      fetchBids();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to hire freelancer');
    } finally {
        setHiring(false);
    }
  };

  if (loading) return <div className="flex h-full items-center justify-center text-surface-400">Loading details...</div>;
  if (!gig) return <div className="flex h-full items-center justify-center text-surface-400">Select a gig to view details</div>;

  const isOwner = user && user._id === gig.ownerId._id;
  const isAssigned = gig.status === 'assigned';

  return (
    <div className="flex flex-col h-full bg-surface-50 relative">
      {/* Header */}
      <div className="p-6 border-b border-surface-200 bg-surface-100">
        <button onClick={() => navigate('/')} className="md:hidden flex items-center text-surface-400 mb-4 hover:text-surface-900">
             <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </button>

        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-2xl font-bold text-surface-900 mb-2 leading-tight">{gig.title}</h1>
                <div className="flex items-center text-sm text-surface-400 space-x-4">
                     <span className="flex items-center"><User className="h-3.5 w-3.5 mr-1.5"/> {gig.ownerId.name}</span>
                     <span className="flex items-center"><Clock className="h-3.5 w-3.5 mr-1.5"/> {new Date(gig.createdAt).toLocaleDateString()}</span>
                </div>
            </div>
             <div className="text-right">
                 <div className="text-xl font-bold text-accent-500">${gig.budget}</div>
                 <div className={`text-xs font-bold uppercase tracking-wider mt-1 ${gig.status === 'open' ? 'text-accent-400' : 'text-orange-500'}`}>
                     {gig.status}
                 </div>
             </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
          {/* Description */}
          <div className="prose prose-invert max-w-none mb-8">
              <h3 className="text-sm font-bold text-surface-900 uppercase tracking-wider mb-2">Project Brief</h3>
              <p className="text-surface-400 whitespace-pre-wrap leading-relaxed">{gig.description}</p>
          </div>

          {/* Owner View: Bids */}
          {isOwner && (
              <div className="border-t border-surface-200 pt-6">
                  <h3 className="text-sm font-bold text-surface-900 uppercase tracking-wider mb-4 flex items-center justify-between">
                      Received Proposals
                      <span className="bg-surface-200 text-surface-900 py-0.5 px-2 rounded-full text-xs">{bids.length}</span>
                  </h3>
                  
                  {bids.length === 0 ? (
                      <div className="bg-surface-50 border border-surface-200 rounded-lg p-8 text-center text-surface-400 text-sm">
                          No proposals yet.
                      </div>
                  ) : (
                      <div className="space-y-4">
                          {bids.map(bid => (
                              <div key={bid._id} className={`group border rounded-lg p-4 transition-all hover:shadow-sm ${
                                  bid.status === 'hired' ? 'bg-accent-500/10 border-accent-500/50' : 'bg-surface-100 border-surface-200'
                              }`}>
                                  <div className="flex justify-between items-start mb-3">
                                      <div className="flex items-center">
                                          <div className="h-8 w-8 rounded-full bg-surface-200 flex items-center justify-center text-xs font-bold text-surface-500 mr-3">
                                              {bid.freelancerId.name.charAt(0)}
                                          </div>
                                          <div>
                                              <div className="font-semibold text-surface-900 text-sm">{bid.freelancerId.name}</div>
                                              <div className="text-xs text-surface-400">{new Date(bid.createdAt).toLocaleDateString()}</div>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                          <div className="font-bold text-surface-900">${bid.price}</div>
                                      </div>
                                  </div>
                                  
                                  <p className="text-sm text-surface-400 mb-4 bg-surface-50 p-3 rounded-md border border-surface-200">
                                      {bid.message}
                                  </p>

                                  <div className="flex justify-end">
                                      {bid.status === 'pending' && !isAssigned && (
                                          <button
                                              onClick={() => initiateHire(bid)}
                                              className="flex items-center px-4 py-2 bg-surface-900 text-surface-50 text-xs font-bold uppercase tracking-wider rounded hover:bg-surface-800 transition-colors"
                                          >
                                              <CheckCircle className="h-3.5 w-3.5 mr-2" /> Review Offer
                                          </button>
                                      )}
                                      {bid.status === 'hired' && (
                                          <span className="flex items-center text-accent-500 text-xs font-bold uppercase tracking-wider">
                                              <CheckCircle className="h-4 w-4 mr-1.5" /> Hired
                                          </span>
                                      )}
                                      {bid.status === 'rejected' && (
                                          <span className="flex items-center text-surface-400 text-xs font-bold uppercase tracking-wider">
                                              <XCircle className="h-4 w-4 mr-1.5" /> Rejected
                                          </span>
                                      )}
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
              </div>
          )}

          {/* Freelancer View: Bid Form */}
          {!isOwner && (
              <div className="border-t border-surface-200 pt-6">
                  <h3 className="text-sm font-bold text-surface-900 uppercase tracking-wider mb-4">Submit Proposal</h3>
                  
                  {isAssigned ? (
                      <div className="bg-orange-900/20 border border-orange-900/30 rounded-lg p-4 text-orange-400 text-sm flex items-center justify-center">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          This position has been filled.
                      </div>
                  ) : (
                      <form onSubmit={handlePlaceBid} className="bg-surface-100 border border-surface-200 rounded-xl p-6">
                           <div className="mb-4">
                              <label className="block text-xs font-bold text-surface-400 uppercase tracking-wider mb-1.5">Your Bid Amount</label>
                              <div className="relative">
                                  <span className="absolute left-3 top-2.5 text-surface-400 text-sm">$</span>
                                  <input 
                                      type="number" 
                                      required
                                      min="0"
                                      className="w-full pl-7 pr-4 py-2 bg-surface-50 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent text-surface-900 placeholder-surface-500"
                                      placeholder="0.00"
                                      value={bidPrice}
                                      onChange={(e) => setBidPrice(e.target.value)}
                                  />
                              </div>
                           </div>
                           
                           <div className="mb-6">
                              <label className="block text-xs font-bold text-surface-400 uppercase tracking-wider mb-1.5">Cover Letter</label>
                              <textarea 
                                  required
                                  rows="4"
                                  className="w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent text-surface-900 placeholder-surface-500"
                                  placeholder="Why are you the best fit for this project?"
                                  value={bidMessage}
                                  onChange={(e) => setBidMessage(e.target.value)}
                              />
                           </div>

                           <button 
                               type="submit"
                               disabled={submitting}
                               className="w-full flex items-center justify-center py-2.5 bg-accent-600 text-white font-bold text-sm rounded-lg hover:bg-accent-700 transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                               {submitting ? 'Sending...' : (
                                   <>
                                    <Send className="h-4 w-4 mr-2" /> Submit Proposal
                                   </>
                               )}
                           </button>
                           
                           {!user && (
                                <p className="text-xs text-center text-surface-500 mt-3">
                                    <Link to="/login" className="text-accent-500 font-medium hover:underline">Log in</Link> to submit a proposal.
                                </p>
                           )}
                      </form>
                  )}
              </div>
          )}
      </div>

      {/* Confirmation Modal */}
      {showHireModal && selectedBid && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-surface-950/80 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-surface-100 rounded-xl shadow-xl border border-surface-200 w-full max-w-sm p-6 transform transition-all scale-100">
                  <div className="flex items-center justify-center h-12 w-12 rounded-full bg-accent-500/10 mx-auto mb-4">
                      <CheckCircle className="h-6 w-6 text-accent-500" />
                  </div>
                  <h3 className="text-lg font-bold text-center text-surface-900 mb-2">Confirm Hiring</h3>
                  <p className="text-sm text-center text-surface-400 mb-6">
                      Are you sure you want to hire <strong>{selectedBid.freelancerId.name}</strong> for <strong>${selectedBid.price}</strong>?
                      <br/><br/>
                      <span className="flex items-center justify-center text-orange-400 text-xs font-bold bg-orange-900/20 p-2 rounded">
                          <AlertTriangle className="h-3 w-3 mr-1" /> This action cannot be undone.
                      </span>
                  </p>
                  
                  <div className="flex space-x-3">
                      <button 
                          onClick={() => setShowHireModal(false)}
                          className="flex-1 py-2 text-surface-400 font-bold text-sm hover:bg-surface-200 rounded-lg transition-colors"
                          disabled={hiring}
                      >
                          Cancel
                      </button>
                      <button 
                          onClick={confirmHire}
                          className="flex-1 py-2 bg-accent-600 text-white font-bold text-sm rounded-lg hover:bg-accent-700 transition-colors shadow-lg shadow-accent-900/20"
                          disabled={hiring}
                      >
                          {hiring ? 'Processing...' : 'Confirm Hire'}
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default GigDetails;
