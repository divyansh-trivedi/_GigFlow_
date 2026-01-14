import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Compass, Briefcase, Activity, User, LogOut, PlusCircle, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SidebarLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Explore', path: '/', icon: Compass },
    { name: 'My Work', path: '/my-work', icon: Briefcase }, // We will map this to dashboard/gigs
    { name: 'Activity', path: '/activity', icon: Activity }, // Dashboard/notifications view
    { name: 'Profile', path: '/profile', icon: User }, // Placeholder
  ];

  return (
    <div className="flex h-screen bg-surface-50 text-surface-900 font-sans overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-surface-50 border-r border-surface-200 shadow-xl z-10">
        <div className="p-6 flex items-center border-b border-surface-200">
            <div className="h-8 w-8 bg-accent-600 rounded-lg mr-3 shadow-lg shadow-accent-500/20"></div>
            <span className="font-bold text-lg tracking-tight text-surface-900">MiniMarket</span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
                <NavLink
                    key={item.name}
                    to={item.path}
                    className={({ isActive }) => `
                        flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                        ${isActive 
                            ? 'bg-surface-100 text-accent-500 shadow-sm border border-surface-200' 
                            : 'text-surface-400 hover:bg-surface-100 hover:text-surface-900'}
                    `}
                >
                    <item.icon className={`h-5 w-5 mr-3 ${location.pathname === item.path ? 'text-accent-500' : 'text-surface-400'}`} />
                    {item.name}
                </NavLink>
            ))}

            <div className="pt-6 mt-6 border-t border-surface-200">
                <p className="px-3 text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">Actions</p>
                <NavLink
                    to="/post-gig"
                    className={({ isActive }) => `
                        flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                        ${isActive ? 'bg-surface-100 text-accent-500 shadow-sm border border-surface-200' : 'text-surface-400 hover:bg-surface-100 hover:text-surface-900'}
                    `}
                >
                     <PlusCircle className="h-5 w-5 mr-3 text-accent-500" />
                     New Gig
                </NavLink>
            </div>
        </nav>

        <div className="p-4 border-t border-surface-200 bg-surface-50">
             {user ? (
                <div className="flex items-center justify-between group cursor-pointer hover:bg-surface-100 p-2 rounded-lg transition-colors">
                    <div className="flex items-center min-w-0">
                        <div className="h-9 w-9 rounded-full bg-surface-200 border border-surface-200 flex items-center justify-center text-xs font-bold text-surface-900 shadow-inner">
                            {user.name.charAt(0)}
                        </div>
                        <div className="ml-3 truncate">
                            <p className="text-sm font-medium text-surface-900 truncate">{user.name}</p>
                            <p className="text-xs text-surface-400 truncate">{user.email}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="text-surface-400 hover:text-red-400 ml-2 p-1.5 hover:bg-surface-200 rounded-md transition-colors">
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
             ) : (
                 <NavLink to="/login" className="flex justify-center w-full py-2 bg-accent-600 text-white rounded-lg text-sm font-bold hover:bg-accent-700 shadow-lg shadow-accent-500/20 transition-all">
                     Sign In
                 </NavLink>
             )}
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-100 border-t border-surface-200 z-50 flex justify-around p-2 pb-safe">
        {navItems.map((item) => (
             <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => `
                    flex flex-col items-center p-2 rounded-lg
                    ${isActive ? 'text-accent-500' : 'text-surface-400'}
                `}
            >
                <item.icon className="h-6 w-6" />
                <span className="text-[10px] mt-1 font-medium">{item.name}</span>
            </NavLink>
        ))}
         <NavLink
            to="/post-gig"
            className={({ isActive }) => `
                flex flex-col items-center p-2 rounded-lg
                ${isActive ? 'text-accent-500' : 'text-surface-400'}
            `}
        >
            <PlusCircle className="h-6 w-6" />
            <span className="text-[10px] mt-1 font-medium">Post</span>
        </NavLink>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative flex flex-col bg-surface-50">
        {children}
      </main>
    </div>
  );
};

export default SidebarLayout;
