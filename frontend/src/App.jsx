import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Pages
import { Toaster } from 'react-hot-toast';
import Splash from './pages/Splash';
import Gateway from './pages/Gateway';
import Home from './pages/Home';
import About from './pages/About';
import SellingDogs from './pages/SellingDogs';
import MainLayout from './layouts/MainLayout';

import LostAndFound from './pages/LostAndFound';
import Future from './pages/Future';
import Auth from './pages/Auth';
import ProtectedRoute from './components/ProtectedRoute';

// User Portal Pages
import UserLayout from './layouts/UserLayout';
import Profile from './pages/user/Profile';
import ManageSellingDogs from './pages/user/ManageSellingDogs';
import ManageLostAndFound from './pages/user/ManageLostAndFound';
import AdoptionRequests from './pages/user/AdoptionRequests';
import AdminDashboard from './pages/admin/AdminDashboard';
import Donate from './pages/Donate';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <div className="min-h-screen bg-background text-text-main font-sans selection:bg-primary selection:text-white">
        <Routes>
          {/* Public Routes without Navbar */}
          <Route path="/" element={<Splash />} />
          <Route path="/gateway" element={<Gateway />} />
          <Route path="/auth" element={<Auth />} />

          {/* Routes with MainLayout (Navbar) */}
          <Route element={<MainLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/selling-dogs" element={<SellingDogs />} />
            <Route path="/lost-and-found" element={<LostAndFound />} />
            <Route path="/future" element={<Future />} />
            <Route path="/donate" element={<Donate />} />

            {/* User Dashboard Routes (Nested inside MainLayout and ProtectedRoute) */}
            <Route element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
              <Route path="/profile" element={<Profile />} />
              <Route path="/selling-dogs/manage" element={<ManageSellingDogs />} />
              <Route path="/lost-and-found/manage" element={<ManageLostAndFound />} />
              <Route path="/adoption-requests" element={<AdoptionRequests />} />
            </Route>
          </Route>

          {/* Admin Dashboard Routes (Isolated Layout) */}
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
