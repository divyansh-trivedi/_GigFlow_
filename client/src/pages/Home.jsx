import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import SplitView from '../components/layout/SplitView';
import GigCard from '../components/ui/GigCard';
import GigDetails from './GigDetails'; // We reuse the logic but might need to refactor its UI slightly
import { Search, Filter, X } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

const Home = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [gigs, setGigs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  useEffect(() => {
    fetchGigs();
  }, [search]); // Re-fetch on search change. For filters, we'll use a manual apply button.

  // Real-time updates for new gigs
  useEffect(() => {
      if (socket) {
          socket.on('gig_created', (newGig) => {
              setGigs(prevGigs => [newGig, ...prevGigs]);
          });

          return () => {
              socket.off('gig_created');
          };
      }
  }, [socket]);

  const fetchGigs = async () => {
    setLoading(true);
    try {
      let query = `/gigs?status=open`;
      if (search) query += `&search=${search}`;
      if (minBudget) query += `&minBudget=${minBudget}`;
      if (maxBudget) query += `&maxBudget=${maxBudget}`;
      
      const { data } = await api.get(query);
      setGigs(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = () => {
      fetchGigs();
      setShowFilters(false);
  };

  const clearFilters = () => {
      setMinBudget('');
      setMaxBudget('');
      setShowFilters(false);
      // We need to trigger a fetch without filters, but fetchGigs reads from state which hasn't updated yet in this closure
      // So we manually call with cleared params or rely on useEffect dependancy if we add them (but we want manual apply)
      // Best approach: reset state and call a clean fetch
      setTimeout(() => { // slight delay to allow state update or pass params directly
          api.get(`/gigs?status=open&search=${search}`).then(({data}) => setGigs(data));
      }, 0);
  };

  const handleGigSelect = (gig) => {
      navigate(`/gigs/${gig._id}`);
  };

  // List Component
  const GigList = (
      <div className="flex flex-col h-full bg-surface-50 border-r border-surface-200">
          <div className="p-5 border-b border-surface-200 bg-surface-100 sticky top-0 z-20 shadow-[0_4px_20px_-12px_rgba(0,0,0,0.1)]">
              <h1 className="text-xl font-bold text-surface-900 mb-4 tracking-tight">Explore Gigs</h1>
              <div className="flex gap-2 mb-2">
                <div className="relative flex-1">
                    <input
                        type="text"
                        placeholder="Search for work..."
                        className="w-full pl-10 pr-4 py-2.5 border border-surface-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent bg-surface-50 focus:bg-surface-100 transition-all shadow-sm text-surface-900 placeholder:text-surface-400"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Search className="absolute left-3.5 top-3 h-4 w-4 text-surface-400" />
                </div>
                <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`px-3 py-2 border rounded-xl flex items-center transition-all shadow-sm ${showFilters || (minBudget || maxBudget) ? 'bg-accent-50 border-accent-200 text-accent-700 shadow-inner' : 'border-surface-300 bg-surface-100 text-surface-400 hover:bg-surface-50 hover:border-surface-400 hover:text-surface-900'}`}
                >
                    <Filter className="h-4 w-4" />
                </button>
              </div>

              {/* Expandable Filter Panel */}
              {showFilters && (
                  <div className="mt-4 p-4 bg-surface-50 rounded-xl border border-surface-200 animate-in slide-in-from-top-2 fade-in duration-200 shadow-inner">
                      <div className="flex justify-between items-center mb-3">
                          <h3 className="text-xs font-bold text-surface-500 uppercase tracking-wider">Budget Range</h3>
                          <button onClick={() => setShowFilters(false)}><X className="h-4 w-4 text-surface-400 hover:text-surface-600"/></button>
                      </div>
                      <div className="flex gap-3 mb-4">
                          <div className="relative flex-1">
                              <span className="absolute left-3 top-2 text-surface-400 text-xs font-bold">$</span>
                              <input 
                                  type="number" 
                                  placeholder="Min" 
                                  className="w-full pl-6 pr-2 py-2 text-sm border border-surface-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent outline-none text-surface-900 bg-surface-100"
                                  value={minBudget}
                                  onChange={(e) => setMinBudget(e.target.value)}
                              />
                          </div>
                          <span className="text-surface-400 self-center">-</span>
                          <div className="relative flex-1">
                              <span className="absolute left-3 top-2 text-surface-400 text-xs font-bold">$</span>
                              <input 
                                  type="number" 
                                  placeholder="Max" 
                                  className="w-full pl-6 pr-2 py-2 text-sm border border-surface-300 rounded-lg focus:ring-2 focus:ring-accent-500 focus:border-transparent outline-none text-surface-900 bg-surface-100"
                                  value={maxBudget}
                                  onChange={(e) => setMaxBudget(e.target.value)}
                              />
                          </div>
                      </div>
                      <div className="flex gap-2">
                          <button 
                              onClick={handleApplyFilters}
                              className="flex-1 bg-accent-600 text-white text-xs font-bold py-2.5 rounded-lg hover:bg-accent-700 transition-all shadow-sm active:transform active:scale-[0.98]"
                          >
                              Apply Filters
                          </button>
                          <button 
                              onClick={clearFilters}
                              className="px-4 bg-surface-100 border border-surface-300 text-surface-400 text-xs font-bold py-2.5 rounded-lg hover:bg-surface-200 transition-colors shadow-sm hover:text-surface-900"
                          >
                              Clear
                          </button>
                      </div>
                  </div>
              )}
          </div>
          
          <div className="flex-1 overflow-y-auto bg-surface-50 p-4">
              {loading ? (
                  <div className="p-10 text-center text-sm text-surface-400 animate-pulse">Loading gigs...</div>
              ) : gigs.length > 0 ? (
                  gigs.map(gig => (
                      <div key={gig._id} className="mb-3">
                        <GigCard 
                            gig={gig} 
                            onClick={handleGigSelect}
                            isActive={id === gig._id}
                        />
                      </div>
                  ))
              ) : (
                  <div className="p-10 text-center text-surface-400 text-sm flex flex-col items-center justify-center h-full">
                      <div className="h-16 w-16 rounded-full bg-surface-100 flex items-center justify-center mb-4">
                          <Search className="h-8 w-8 text-surface-300" />
                      </div>
                      <p className="font-medium text-surface-500">No gigs found</p>
                      <p className="text-xs mt-1">Try adjusting your search or filters</p>
                      {(minBudget || maxBudget || search) && (
                          <button onClick={clearFilters} className="mt-4 text-accent-600 hover:text-accent-700 font-bold text-xs uppercase tracking-wide border border-accent-200 px-4 py-2 rounded-lg hover:bg-accent-50 transition-colors">Clear filters</button>
                      )}
                  </div>
              )}
          </div>
      </div>
  );

  // Detail Component
  return (
    <SplitView 
        list={GigList}
        details={id ? <GigDetails key={id} /> : null} 
        emptyMessage="Select a gig from the list to view details"
    />
  );
};

export default Home;
