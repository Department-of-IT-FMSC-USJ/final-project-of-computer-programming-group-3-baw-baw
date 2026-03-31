import { Link } from 'react-router-dom';
import { ArrowRight, UserPlus } from 'lucide-react';

const Gateway = () => {
  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center bg-background p-6">
      
      {/* Brand Logo */}
      <div className="absolute top-8 left-8">
        <h1 className="text-3xl font-bold tracking-tight text-primary-dark select-none">
          🐾 Baw Baw
        </h1>
      </div>

      <div className="w-full max-w-2xl animate-slide-up flex flex-col items-center text-center space-y-12">
        <div className="space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold text-text-main">
            Welcome to the Community
          </h2>
          <p className="text-lg text-text-muted max-w-lg mx-auto">
            Choose how you'd like to proceed. Register to help rescue dogs, or browse our current listings to find your new best friend.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 w-full max-w-xl">
          <Link 
            to="/auth" 
            className="group flex flex-col items-center justify-center gap-3 p-8 glass-card hover:bg-primary-light/10"
          >
            <div className="w-16 h-16 rounded-full bg-primary-light/20 flex items-center justify-center text-primary-dark group-hover:scale-110 transition-transform duration-300">
              <UserPlus size={32} />
            </div>
            <span className="text-xl font-semibold text-primary-dark">Join Our Community</span>
            <span className="text-sm text-text-muted text-center">Create an account to adopt or report missing dogs</span>
          </Link>

          <Link 
            to="/home" 
            className="group flex flex-col items-center justify-center gap-3 p-8 glass-card hover:bg-secondary-light/10"
          >
            <div className="w-16 h-16 rounded-full bg-secondary-light/20 flex items-center justify-center text-secondary-dark group-hover:scale-110 transition-transform duration-300">
              <ArrowRight size={32} />
            </div>
            <span className="text-xl font-semibold text-secondary-dark">Go Forward</span>
            <span className="text-sm text-text-muted text-center">Browse as a guest and explore our platform</span>
          </Link>
        </div>
      </div>
      
    </div>
  );
};

export default Gateway;
