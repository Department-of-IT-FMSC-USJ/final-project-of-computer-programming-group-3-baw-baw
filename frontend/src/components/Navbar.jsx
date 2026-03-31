import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User as UserIcon, LogOut, Settings, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();

  const links = [
    { name: 'Home', path: '/home' },
    { name: 'About', path: '/about' },
    { name: 'Selling Dogs', path: '/selling-dogs' },
    { name: 'Lost & Found', path: '/lost-and-found' },
    { name: 'Future', path: '/future' },
    { name: 'Donate', path: '/donate' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b-0 shadow-sm py-4 px-6 md:px-12 flex items-center justify-between">
      {/* Brand Logo */}
      <Link to="/home" className="flex items-center gap-2 group">
        <span className="text-2xl font-bold tracking-tight text-primary-dark group-hover:scale-105 transition-transform duration-300">
          🐾 Baw Baw
        </span>
      </Link>

      {/* Desktop Links */}
      <div className="hidden md:flex items-center gap-8">
        {links.map((link) => (
          <Link
            key={link.name}
            to={link.path}
            className={`text-sm font-medium transition-all duration-300 hover:-translate-y-1 hover:text-primary ${
              isActive(link.path) ? 'text-primary-dark font-bold' : 'text-text-muted'
            }`}
          >
            {link.name}
          </Link>
        ))}
        {/* Auth Button or Profile */}
        {!isAuthenticated ? (
          <Link 
            to="/auth" 
            className="ml-4 px-6 py-2 rounded-full bg-primary-dark text-white shadow-soft hover:shadow-float hover:-translate-y-1 transition-all duration-300 text-sm font-medium"
          >
            Sign In
          </Link>
        ) : (
          <div className="relative ml-4">
            <button 
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 bg-white border border-white/50 px-4 py-2 rounded-full shadow-sm hover:shadow-md transition-all duration-300 group"
            >
              <div className="w-8 h-8 rounded-full bg-primary-light/20 flex items-center justify-center text-primary-dark group-hover:bg-primary-dark group-hover:text-white transition-colors">
                <UserIcon size={16} />
              </div>
              <span className="text-sm font-semibold text-text-main">{user?.name}</span>
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="absolute right-0 mt-3 w-56 bg-white/95 backdrop-blur-md border border-white/30 rounded-2xl shadow-float py-2 z-50 animate-slide-up">
                <Link to="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-text-main hover:bg-primary-light/10 transition-colors">
                  <Settings size={18} className="text-text-muted" /> My Profile
                </Link>
                {user?.is_admin && (
                  <Link to="/admin" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-primary-dark hover:bg-primary-light/10 transition-colors">
                    <ShieldAlert size={18} className="text-primary-dark" /> Admin Panel
                  </Link>
                )}
                <div className="h-px w-full bg-gray-100 my-1" />
                <button 
                  onClick={() => { logout(); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                >
                  <LogOut size={18} /> Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Menu Toggle */}
      <button 
        className="md:hidden text-primary-dark"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 w-full bg-white/95 backdrop-blur-md shadow-float flex flex-col items-center py-6 gap-6 md:hidden animate-slide-up border-t border-white/20">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`text-lg font-medium ${
                isActive(link.path) ? 'text-primary-dark font-bold' : 'text-text-muted'
              }`}
            >
              {link.name}
            </Link>
          ))}
          {/* Mobile Auth */}
          {!isAuthenticated ? (
            <Link 
              to="/auth" 
              onClick={() => setIsOpen(false)}
              className="px-8 py-3 rounded-full bg-primary-dark text-white shadow-soft text-lg font-medium"
            >
              Sign In
            </Link>
          ) : (
            <div className="flex flex-col items-center gap-4 border-t border-gray-100 pt-6 w-full px-6">
               <span className="text-sm text-text-muted">Logged in as <strong className="text-primary-dark">{user?.name}</strong></span>
               <Link 
                to="/profile" 
                onClick={() => setIsOpen(false)}
                className="w-full px-8 py-3 rounded-full bg-white border border-gray-200 shadow-sm text-lg font-medium text-center hover:bg-gray-50 flex justify-center items-center gap-2"
              >
                <Settings size={20} /> My Profile
              </Link>
              {user?.is_admin && (
                <Link 
                  to="/admin" 
                  onClick={() => setIsOpen(false)}
                  className="w-full px-8 py-3 rounded-full bg-primary-light/10 border border-primary-light/30 shadow-sm text-lg font-bold text-primary-dark text-center hover:bg-primary-light/20 flex justify-center items-center gap-2"
                >
                  <ShieldAlert size={20} /> Admin Panel
                </Link>
              )}
              <button 
                onClick={() => { logout(); setIsOpen(false); }}
                className="w-full px-8 py-3 rounded-full bg-red-50 text-red-600 shadow-sm text-lg font-medium hover:bg-red-100 flex justify-center items-center gap-2"
              >
                <LogOut size={20} /> Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
