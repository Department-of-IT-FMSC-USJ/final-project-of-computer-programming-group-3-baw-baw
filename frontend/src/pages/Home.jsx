import { Link } from 'react-router-dom';
import { Heart, Search, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  return (
    <div className="flex flex-col gap-12 pt-8">
      
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative text-center py-20 px-6 glass-card overflow-hidden group"
      >
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-primary-light/5 to-secondary-light/5 -z-10" />
        
        <div className="max-w-3xl mx-auto space-y-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >
            <h1 className="text-5xl md:text-6xl font-black text-primary-dark tracking-tighter leading-tight">
              Compassion in <span className="text-secondary-dark">Action.</span>
            </h1>
            <p className="text-xl md:text-2xl text-text-muted mt-6 font-light leading-relaxed">
              Together, we can provide a safer, happier life for stray dogs. Explore adoptions, report lost pets, or contribute to our mission.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="pt-4 flex flex-wrap justify-center gap-5"
          >
            <Link to="/selling-dogs" className="px-10 py-4 bg-primary-dark text-white rounded-2xl font-bold shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex items-center gap-3 group">
              <Search size={22} className="group-hover:rotate-12 transition-transform" /> Browse Registry
            </Link>
            <Link to="/donate" className="px-10 py-4 bg-secondary text-white rounded-2xl font-bold shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex items-center gap-3 group">
              <Heart size={22} className="group-hover:scale-125 transition-transform" /> Support Mission
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* Quick Action Cards */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-50px" }}
        className="grid grid-cols-1 md:grid-cols-3 gap-8"
      >
        {[
          {
            title: 'Adopt a Friend',
            desc: 'Browse dogs looking for their forever homes. Find your perfect companion.',
            icon: <Heart size={32} className="text-secondary-dark" />,
            link: '/selling-dogs',
            color: 'bg-secondary-light/5 border-secondary-light/20'
          },
          {
            title: 'Lost & Found',
            desc: 'Lost a dog or found one? Post an alert to our community bulletin board.',
            icon: <ShieldAlert size={32} className="text-primary-dark" />,
            link: '/lost-and-found',
            color: 'bg-primary-light/5 border-primary-light/20'
          },
          {
            title: 'Our Vision',
            desc: 'Learn about our mission to improve the lives of strays across the country.',
            icon: <Search size={32} className="text-[#3A506B]" />,
            link: '/future',
            color: 'bg-slate-50 border-slate-200'
          }
        ].map((action, idx) => (
          <motion.div 
            key={idx}
            variants={cardVariants}
            whileHover={{ y: -8, scale: 1.02 }}
          >
            <Link 
              to={action.link}
              className={`glass-card p-10 h-full flex flex-col items-center text-center gap-6 group border ${action.color} hover:shadow-2xl transition-all duration-500`}
            >
              <div className="w-20 h-20 rounded-3xl bg-white flex items-center justify-center group-hover:rotate-[10deg] transition-transform duration-500 shadow-soft border border-white">
                {action.icon}
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-bold text-text-main tracking-tight">{action.title}</h3>
                <p className="text-text-muted leading-relaxed font-medium">{action.desc}</p>
              </div>
              <div className="mt-auto pt-4 opacity-0 group-hover:opacity-100 transition-opacity font-bold text-sm flex items-center gap-2 text-primary-dark">
                Explore Module <ArrowRight size={16} />
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.section>
      
    </div>
  );
};

const ArrowRight = ({ size, className }) => (
    <svg 
        width={size} height={size} viewBox="0 0 24 24" fill="none" 
        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" 
        className={className}
    >
        <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
);

export default Home;
