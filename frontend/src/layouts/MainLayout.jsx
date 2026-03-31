import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';

const MainLayout = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <Navbar />
      
      <main className="flex-1 flex flex-col w-full max-w-7xl mx-auto p-6 md:p-12 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex-1 flex flex-col"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      
      {/* Decorative background elements */}
      <div className="fixed top-20 -left-20 w-72 h-72 bg-primary-light/10 rounded-full blur-3xl -z-10 animate-float" />
      <div className="fixed bottom-20 -right-20 w-96 h-96 bg-secondary-light/10 rounded-full blur-3xl -z-10 animate-float-delayed" />
    </div>
  );
};

export default MainLayout;
