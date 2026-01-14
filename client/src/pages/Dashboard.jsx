import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
    Activity, 
    Briefcase, 
    CheckCircle, 
    Clock, 
    AlertCircle, 
    Bell,
    ArrowRight
} from 'lucide-react';

const Dashboard = ({ initialTab = 'activity' }) => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  
  // Data States
  const [stats, setStats] = useState(null);
  const [myGigs, setMyGigs] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  // Loading States - Granular to prevent blocking UI
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingGigs, setIsLoadingGigs] = useState(true);
  const [isLoadingBids, setIsLoadingBids] = useState(true);
  const [isLoadingNotifs, setIsLoadingNotifs] = useState(true);
  
  // Tabs: 'activity' (default), 'my-gigs', 'notifications'
  const [activeTab, setActiveTab] = useState(initialTab);

  // Fix: Update activeTab whenever initialTab prop changes (e.g. route change)
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Fetch data independently so one slow request doesn't block the others
  useEffect(() => {
    const fetchStats = async () => {
        try {
            const res = await api.get('/dashboard');
            setStats(res.data);
        } catch (e) { console.error("Stats error", e); } 
        finally { setIsLoadingStats(false); }
    };

    const fetchGigs = async () => {
        try {
            const res = await api.get('/gigs/my');
            setMyGigs(res.data);
        } catch (e) { console.error("Gigs error", e); } 
        finally { setIsLoadingGigs(false); }
    };

    const fetchBids = async () => {
        try {
            const res = await api.get('/bids/my');
            setMyBids(res.data);
        } catch (e) { console.error("Bids error", e); } 
        finally { setIsLoadingBids(false); }
    };

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (e) { console.error("Notifs error", e); } 
        finally { setIsLoadingNotifs(false); }
    };

    // Execute all fetches
    fetchStats();
    fetchGigs();
    fetchBids();
    fetchNotifications();

  }, []); // Run once on mount

  const markNotificationRead = async (id) => {
    try {
        await api.patch(`/notifications/${id}/read`);
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (error) {
        console.error(error);
    }
  };

  // Render Helpers
  const StatCard = ({ label, value, icon: Icon, color, loading }) => (
      <div className="bg-surface-100 border border-surface-200 p-5 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow duration-200">
          <div>
              <p className="text-xs font-bold text-surface-400 uppercase tracking-wider mb-1.5">{label}</p>
              {loading ? (
                  <div className="h-8 w-16 bg-surface-200 rounded animate-pulse"></div>
              ) : (
                  <p className="text-3xl font-bold text-surface-900 tracking-tight">{value}</p>
              )}
          </div>
          <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${color} shadow-inner`}>
              <Icon className="h-6 w-6 text-white" />
          </div>
      </div>
  );

  return (
    <div className="w-full h-full p-6 md:p-8 overflow-y-auto">
      <header className="mb-8">
          <h1 className="text-2xl font-bold text-surface-900 mb-2">
              {activeTab === 'activity' && 'Activity Overview'}
              {activeTab === 'my-gigs' && 'My Work'}
              {activeTab === 'notifications' && 'Notifications'}
          </h1>
          <div className="flex space-x-6 border-b border-surface-200">
              <button 
                onClick={() => setActiveTab('activity')}
                className={`pb-3 text-sm font-medium transition-colors ${activeTab === 'activity' ? 'text-accent-500 border-b-2 border-accent-500' : 'text-surface-400 hover:text-surface-200'}`}
              >
                  Overview
              </button>
              <button 
                onClick={() => setActiveTab('my-gigs')}
                className={`pb-3 text-sm font-medium transition-colors ${activeTab === 'my-gigs' ? 'text-accent-500 border-b-2 border-accent-500' : 'text-surface-400 hover:text-surface-200'}`}
              >
                  Work & Bids
              </button>
              <button 
                onClick={() => setActiveTab('notifications')}
                className={`pb-3 text-sm font-medium transition-colors ${activeTab === 'notifications' ? 'text-accent-500 border-b-2 border-accent-500' : 'text-surface-400 hover:text-surface-200'}`}
              >
                  Inbox
                  {!isLoadingNotifs && notifications.filter(n => !n.isRead).length > 0 && (
                      <span className="ml-2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                          {notifications.filter(n => !n.isRead).length}
                      </span>
                  )}
              </button>
          </div>
      </header>

      {/* OVERVIEW TAB */}
      {activeTab === 'activity' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Quick Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard label="Posted" value={stats?.client?.gigsPosted || 0} icon={Briefcase} color="bg-primary-600" loading={isLoadingStats} />
                  <StatCard label="Hired" value={stats?.client?.gigsAssigned || 0} icon={CheckCircle} color="bg-accent-600" loading={isLoadingStats} />
                  <StatCard label="Applied" value={stats?.freelancer?.bidsSubmitted || 0} icon={Clock} color="bg-orange-600" loading={isLoadingStats} />
                  <StatCard label="Won" value={stats?.freelancer?.bidsHired || 0} icon={Activity} color="bg-purple-600" loading={isLoadingStats} />
              </div>

              <div className="bg-surface-100 border border-surface-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="p-5 border-b border-surface-200 bg-surface-50/50 flex justify-between items-center">
                      <h3 className="font-bold text-surface-900 text-sm uppercase tracking-wider">Recent Activity Stream</h3>
                  </div>
                  <div className="divide-y divide-surface-200">
                      {isLoadingNotifs ? (
                          <div className="p-8 text-center text-surface-400 animate-pulse">Loading activity...</div>
                      ) : notifications.length > 0 ? (
                          notifications.slice(0, 5).map(notif => (
                              <div key={notif._id} className="p-4 flex items-start hover:bg-surface-50 transition-colors">
                                  <div className={`mt-1 h-2 w-2 rounded-full mr-4 flex-shrink-0 ${notif.isRead ? 'bg-surface-300' : 'bg-accent-500'}`} />
                                  <div className="flex-1">
                                      <p className={`text-sm ${notif.isRead ? 'text-surface-500' : 'text-surface-900 font-medium'}`}>
                                          {notif.message}
                                      </p>
                                      <p className="text-xs text-surface-400 mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
                                  </div>
                              </div>
                          ))
                      ) : (
                          <div className="p-8 text-center text-surface-400 text-sm">No recent activity.</div>
                      )}
                  </div>
                  <div className="p-4 bg-surface-50 text-center border-t border-surface-200">
                      <button onClick={() => setActiveTab('notifications')} className="text-xs font-bold text-surface-500 hover:text-accent-500 uppercase tracking-wide transition-colors">View All Notifications</button>
                  </div>
              </div>
          </div>
      )}

      {/* WORK & BIDS TAB */}
      {activeTab === 'my-gigs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Posted Gigs Column */}
              <div>
                  <h3 className="font-bold text-surface-900 text-lg mb-4 flex items-center">
                      <Briefcase className="h-5 w-5 mr-2 text-surface-400" /> Gigs Posted
                  </h3>
                  <div className="space-y-3">
                      {isLoadingGigs ? (
                          [1, 2, 3].map(i => <div key={i} className="h-24 bg-surface-100 rounded-xl animate-pulse"></div>)
                      ) : myGigs.length > 0 ? myGigs.map(gig => (
                          <div key={gig._id} className="bg-surface-100 border border-surface-200 rounded-xl p-5 hover:border-accent-500/50 hover:shadow-md transition-all duration-200 group cursor-pointer">
                              <div className="flex justify-between items-start mb-3">
                                  <Link to={`/gigs/${gig._id}`} className="font-bold text-lg text-surface-900 group-hover:text-accent-500 line-clamp-1">
                                      {gig.title}
                                  </Link>
                                  <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide ${gig.status === 'open' ? 'bg-accent-500/10 text-accent-400' : 'bg-surface-200 text-surface-600'}`}>
                                      {gig.status}
                                  </span>
                              </div>
                              <div className="flex justify-between items-end text-sm text-surface-500">
                                  <span className="flex items-center"><Clock className="h-3.5 w-3.5 mr-1.5"/> {new Date(gig.createdAt).toLocaleDateString()}</span>
                                  <span className="font-bold text-xl text-surface-900">${gig.budget}</span>
                              </div>
                          </div>
                      )) : (
                          <p className="text-sm text-surface-400 italic">You haven't posted any gigs.</p>
                      )}
                  </div>
              </div>

              {/* My Bids Column */}
              <div>
                  <h3 className="font-bold text-surface-900 text-lg mb-4 flex items-center">
                      <ArrowRight className="h-5 w-5 mr-2 text-surface-400" /> My Proposals
                  </h3>
                  <div className="space-y-3">
                       {isLoadingBids ? (
                           [1, 2, 3].map(i => <div key={i} className="h-24 bg-surface-100 rounded-xl animate-pulse"></div>)
                       ) : myBids.length > 0 ? myBids.map(bid => (
                          <div key={bid._id} className="bg-surface-100 border border-surface-200 rounded-xl p-5 relative overflow-hidden hover:shadow-md transition-all duration-200">
                              {/* Left Status Bar */}
                              <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                                  bid.status === 'hired' ? 'bg-accent-500' : bid.status === 'rejected' ? 'bg-red-400' : 'bg-orange-400'
                              }`} />
                              
                              <div className="pl-4">
                                  <p className="text-xs text-surface-400 uppercase tracking-wider font-bold mb-1.5">
                                    Application For
                                  </p>
                                  <Link to={`/gigs/${bid.gigId._id}`} className="font-bold text-lg text-surface-900 hover:text-accent-500 block mb-3">
                                      {bid.gigId.title}
                                  </Link>
                                  <div className="flex justify-between items-center bg-surface-50 p-3 rounded-lg text-sm border border-surface-200">
                                      <span className="text-surface-600 font-medium">Your Bid: <span className="font-bold text-surface-900 ml-1">${bid.price}</span></span>
                                      <span className={`text-xs font-bold uppercase tracking-wide px-2 py-0.5 rounded ${
                                          bid.status === 'hired' ? 'bg-accent-500/10 text-accent-500' : bid.status === 'rejected' ? 'bg-red-900/20 text-red-500' : 'bg-orange-900/20 text-orange-500'
                                      }`}>
                                          {bid.status}
                                      </span>
                                  </div>
                              </div>
                          </div>
                      )) : (
                          <p className="text-sm text-surface-400 italic">You haven't submitted any proposals.</p>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {activeTab === 'notifications' && (
          <div className="bg-surface-100 border border-surface-200 rounded-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="divide-y divide-surface-200">
                  {isLoadingNotifs ? (
                      <div className="p-10 text-center text-surface-400 animate-pulse">Loading notifications...</div>
                  ) : notifications.length > 0 ? notifications.map(notif => (
                      <div 
                        key={notif._id} 
                        className={`p-4 flex items-start transition-colors ${notif.isRead ? 'bg-surface-100' : 'bg-surface-50/50'}`}
                      >
                           <div className={`mt-1 mr-4 rounded-full p-2 ${notif.isRead ? 'bg-surface-200 text-surface-400' : 'bg-accent-500/10 text-accent-500'}`}>
                               <Bell className="h-4 w-4" />
                           </div>
                           <div className="flex-1">
                               <p className={`text-sm mb-1 ${notif.isRead ? 'text-surface-500' : 'text-surface-900 font-semibold'}`}>
                                   {notif.message}
                               </p>
                               <div className="flex items-center space-x-4 text-xs text-surface-400">
                                   <span>{new Date(notif.createdAt).toLocaleString()}</span>
                                   {!notif.isRead && (
                                       <button onClick={() => markNotificationRead(notif._id)} className="text-accent-500 hover:underline font-medium">Mark as Read</button>
                                   )}
                                   {notif.gigId && (
                                       <Link to={`/gigs/${notif.gigId}`} className="text-surface-500 hover:text-surface-900 underline">View Context</Link>
                                   )}
                               </div>
                           </div>
                      </div>
                  )) : (
                      <div className="p-10 text-center text-surface-400">You're all caught up! No notifications.</div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
