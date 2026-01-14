import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import SidebarLayout from './layouts/SidebarLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PostGig from './pages/PostGig';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import { useAuth } from './context/AuthContext';
import { useSocket } from './context/SocketContext';
import { ToastContainer, toast } from 'react-toastify';
import { useEffect } from 'react';
import 'react-toastify/dist/ReactToastify.css';

// Placeholder components for now
const GigDetails = () => <div className="p-10">Gig Details Page (Coming Soon)</div>;

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const App = () => {
  const { socket } = useSocket();

  useEffect(() => {
    if (socket) {
      socket.on('notification', (data) => {
        toast.info(data.message, {
            onClick: () => window.location.href = `/gigs/${data.gigId}` // Simple navigation
        });
      });

      return () => {
        socket.off('notification');
      };
    }
  }, [socket]);

  return (
    <div className="min-h-screen bg-surface-50 font-sans text-surface-900">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/*" element={
            <SidebarLayout>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/post-gig" element={
                        <ProtectedRoute>
                            <PostGig />
                        </ProtectedRoute>
                    } />
                    <Route path="/gigs/:id" element={<Home />} /> {/* Route detail view back to Home for SplitView */}
                    <Route path="/activity" element={
                        <ProtectedRoute>
                            {/* Explicitly pass initialTab to fix navigation bug */}
                            <Dashboard initialTab="activity" />
                        </ProtectedRoute>
                    } />
                     <Route path="/my-work" element={
                        <ProtectedRoute>
                             <Dashboard initialTab="my-gigs" />
                        </ProtectedRoute>
                    } />
                     <Route path="/profile" element={
                        <ProtectedRoute>
                             <Profile />
                        </ProtectedRoute>
                    } />
                </Routes>
            </SidebarLayout>
        } />
      </Routes>
      <ToastContainer position="bottom-right" theme="dark" />
    </div>
  );
};

export default App;
