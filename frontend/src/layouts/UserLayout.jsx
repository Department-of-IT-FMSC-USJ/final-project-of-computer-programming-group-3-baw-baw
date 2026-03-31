import { Outlet, NavLink } from 'react-router-dom';
import { User, Image, ShieldAlert, HeartHandshake } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const UserLayout = () => {
  const { user } = useAuth();
  
  const sidebarLinks = [
    { name: 'My Profile', path: '/profile', icon: <User size={20} /> },
    { name: 'My Selling Dogs', path: '/selling-dogs/manage', icon: <Image size={20} /> },
    { name: 'My Lost & Found', path: '/lost-and-found/manage', icon: <ShieldAlert size={20} /> },
    { name: 'Adoption Requests', path: '/adoption-requests', icon: <HeartHandshake size={20} /> },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] w-full max-w-7xl mx-auto py-8 px-4 gap-8 animate-fade-in relative z-10">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-72 glass-panel rounded-3xl p-6 shadow-soft h-fit sticky top-28 flex flex-col gap-8">
        <div className="flex flex-col items-center gap-3 text-center border-b border-gray-100 pb-6">
          <div className="w-20 h-20 rounded-full bg-primary-light/20 flex items-center justify-center text-primary-dark shadow-inner-soft">
            <User size={36} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-text-main">{user?.name || 'User'}</h2>
            <p className="text-sm text-text-muted">{user?.email || 'user@example.com'}</p>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          {sidebarLinks.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-primary-dark text-white font-medium shadow-md -translate-y-0.5' 
                    : 'text-text-muted hover:bg-primary-light/10 hover:text-primary-dark'
                }`
              }
            >
              {link.icon}
              {link.name}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 w-full bg-white/40 backdrop-blur-md rounded-3xl border border-white/40 shadow-soft p-6 md:p-10 relative overflow-hidden">
        {/* Subtle decorative background gradient inside main area */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-light/5 rounded-full blur-3xl -z-10 animate-float-slow" />
        <Outlet />
      </main>

    </div>
  );
};

export default UserLayout;
