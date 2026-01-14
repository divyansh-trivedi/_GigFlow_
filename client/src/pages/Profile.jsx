import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Mail, LogOut, Shield, Calendar } from 'lucide-react';
import api from '../services/api';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/dashboard');
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch profile stats", error);
      }
    };
    fetchStats();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return <div className="p-8 text-center text-surface-400">Please log in to view profile.</div>;

  return (
    <div className="w-full h-full p-6 md:p-8 overflow-y-auto animate-in fade-in duration-500">
      <h1 className="text-2xl font-bold text-surface-900 mb-8">My Profile</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: User Card */}
        <div className="md:col-span-1">
            <div className="bg-surface-100 border border-surface-200 rounded-xl p-6 text-center shadow-sm">
                <div className="h-24 w-24 bg-surface-50 text-accent-500 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 border border-surface-200">
                    {user.name.charAt(0).toUpperCase()}
                </div>
                <h2 className="text-xl font-bold text-surface-900 mb-1">{user.name}</h2>
                <p className="text-sm text-surface-400 mb-6">{user.email}</p>
                
                <div className="border-t border-surface-200 pt-6 text-left space-y-3">
                    <div className="flex items-center text-sm text-surface-400">
                        <Mail className="h-4 w-4 mr-3 text-surface-500" />
                        {user.email}
                    </div>
                    <div className="flex items-center text-sm text-surface-400">
                         <Calendar className="h-4 w-4 mr-3 text-surface-500" />
                         Joined {new Date(user.createdAt || Date.now()).toLocaleDateString()}
                    </div>
                     <div className="flex items-center text-sm text-surface-400">
                         <Shield className="h-4 w-4 mr-3 text-surface-500" />
                         Verified Account
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-surface-200">
                    <button 
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center px-4 py-2 border border-surface-200 text-surface-400 rounded-lg hover:bg-surface-50 font-medium transition-colors hover:text-surface-900"
                    >
                        <LogOut className="h-4 w-4 mr-2" /> Sign Out
                    </button>
                </div>
            </div>
        </div>

        {/* Right Column: Activity Summary */}
        <div className="md:col-span-2 space-y-6">
            <div className="bg-surface-100 border border-surface-200 rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-surface-900 mb-4">Account Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                     <div className="p-4 bg-surface-50 rounded-lg border border-surface-200">
                         <p className="text-xs font-bold text-surface-400 uppercase tracking-wider mb-1">Gigs Posted</p>
                         <p className="text-2xl font-bold text-surface-900">{stats?.client?.gigsPosted || 0}</p>
                     </div>
                     <div className="p-4 bg-surface-50 rounded-lg border border-surface-200">
                         <p className="text-xs font-bold text-surface-400 uppercase tracking-wider mb-1">Hires Made</p>
                         <p className="text-2xl font-bold text-surface-900">{stats?.client?.gigsAssigned || 0}</p>
                     </div>
                     <div className="p-4 bg-surface-50 rounded-lg border border-surface-200">
                         <p className="text-xs font-bold text-surface-400 uppercase tracking-wider mb-1">Proposals Sent</p>
                         <p className="text-2xl font-bold text-surface-900">{stats?.freelancer?.bidsSubmitted || 0}</p>
                     </div>
                      <div className="p-4 bg-surface-50 rounded-lg border border-surface-200">
                         <p className="text-xs font-bold text-surface-400 uppercase tracking-wider mb-1">Jobs Won</p>
                         <p className="text-2xl font-bold text-surface-900">{stats?.freelancer?.bidsHired || 0}</p>
                     </div>
                </div>
            </div>

            <div className="bg-surface-100 border-l-4 border-l-accent-500 rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-surface-900 mb-2">Pro Tip</h3>
                <p className="text-surface-400 text-sm leading-relaxed">
                    Complete more gigs to earn badges and increase your visibility on the marketplace. Keep your response rate high to attract more clients!
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
