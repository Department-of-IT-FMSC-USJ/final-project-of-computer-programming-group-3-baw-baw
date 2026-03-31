import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Lock, Mail, Phone, MapPin, Heart, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    district: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const validateEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.email.trim()) {
      nextErrors.email = 'Email required.';
    } else if (!validateEmail(formData.email.trim())) {
      nextErrors.email = 'Invalid email.';
    }

    if (!formData.password) {
      nextErrors.password = 'Password required.';
    } else if (formData.password.length < 8) {
      nextErrors.password = 'Min 8 characters.';
    }

    if (!isLogin) {
      if (!formData.name.trim()) {
        nextErrors.name = 'Name required.';
      }
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleInputChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    setError('');
  };

  const handleSubmit = async (e, mode) => {
    e.preventDefault();
    setError('');
    const isValid = validateForm();
    
    // To allow switching without validating the other form's fields
    if (!isValid) return;

    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login({ email: formData.email.trim(), password: formData.password });
      } else {
        await signup({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          phone: formData.phone.trim() || null,
          district: formData.district.trim() || null,
        });
      }
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Switch handler clears errors
  const toggleMode = () => {
      setIsLogin(!isLogin);
      setError('');
      setFieldErrors({});
  };

  // Animation variants
  const panelVariants = {
    login: { x: "-100%", borderRadius: "0 3rem 3rem 0" }, // Panel moves to left, reveals Login on right
    signup: { x: "0%", borderRadius: "3rem 0 0 3rem" }    // Panel on right, reveals Signup on left
  };
  
  const formOpacityVariants = {
    hidden: { opacity: 0, y: 30, transition: { duration: 0.3 } },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.2 } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-light/10 flex items-center justify-center p-4 lg:p-10 relative overflow-hidden">
      
      <Link to="/" className="absolute top-8 left-8 flex items-center gap-3 text-primary-dark font-black tracking-widest uppercase text-xs hover:text-secondary-dark transition-colors z-50 bg-white/50 backdrop-blur-md px-5 py-3 rounded-full shadow-sm hover:shadow-md">
        <ArrowLeft size={16} /> Gateway
      </Link>

      {/* Main Container - Desktop Swap Design */}
      <div className="relative w-full max-w-5xl h-[800px] lg:h-[700px] bg-white/80 backdrop-blur-2xl rounded-[3rem] shadow-4xl overflow-hidden flex flex-col lg:flex-row border-4 border-white">
        
        {/* Left Side - Sign Up Form (Desktop) / Top (Mobile) */}
        <div className="w-full lg:w-1/2 h-1/2 lg:h-full flex items-center justify-center p-8 lg:p-16 relative">
            <AnimatePresence mode="wait">
                {!isLogin && (
                    <motion.form 
                        variants={formOpacityVariants} initial="hidden" animate="show" exit="hidden"
                        onSubmit={(e) => handleSubmit(e, 'signup')} 
                        className="w-full max-w-sm space-y-5"
                    >
                        <div className="mb-8 text-center lg:text-left">
                            <h2 className="text-4xl font-black text-primary-dark tracking-tighter">Join the Pack.</h2>
                            <p className="text-text-muted mt-2 font-medium">Create an account to start adopting or broadcasting.</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <InputField icon={User} label="Full Name" value={formData.name} onChange={(val) => handleInputChange('name', val)} error={fieldErrors.name} />
                            <InputField icon={Phone} label="Phone" value={formData.phone} onChange={(val) => handleInputChange('phone', val)} />
                        </div>
                        <InputField icon={Mail} type="email" label="Email Address" value={formData.email} onChange={(val) => handleInputChange('email', val)} error={fieldErrors.email} />
                        <InputField icon={MapPin} label="District" value={formData.district} onChange={(val) => handleInputChange('district', val)} />
                        <InputField icon={Lock} type="password" label="Password" value={formData.password} onChange={(val) => handleInputChange('password', val)} error={fieldErrors.password} />

                        {error && <p className="text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-100 font-bold">{error}</p>}

                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={submitting} className="w-full py-4 bg-primary-dark text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all">
                            {submitting ? 'Authenticating...' : 'Sign Up Now'}
                        </motion.button>
                        
                        {/* Mobile Toggle */}
                        <div className="lg:hidden text-center mt-6">
                            <p className="text-sm font-bold text-text-muted">Already have an account? <span onClick={toggleMode} className="text-secondary-dark cursor-pointer">Log In</span></p>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>
        </div>

        {/* Right Side - Login Form (Desktop) / Bottom (Mobile) */}
        <div className="w-full lg:w-1/2 h-1/2 lg:h-full flex items-center justify-center p-8 lg:p-16 relative bg-slate-50 lg:bg-transparent">
            <AnimatePresence mode="wait">
                {isLogin && (
                    <motion.form 
                        variants={formOpacityVariants} initial="hidden" animate="show" exit="hidden"
                        onSubmit={(e) => handleSubmit(e, 'login')} 
                        className="w-full max-w-sm space-y-6"
                    >
                        <div className="mb-10 text-center lg:text-left">
                            <h2 className="text-4xl font-black text-primary-dark tracking-tighter">Welcome Back.</h2>
                            <p className="text-text-muted mt-2 font-medium">Enter your credentials to access the nexus.</p>
                        </div>

                        <InputField icon={Mail} type="email" label="Email Address" value={formData.email} onChange={(val) => handleInputChange('email', val)} error={fieldErrors.email} />
                        <InputField icon={Lock} type="password" label="Password" value={formData.password} onChange={(val) => handleInputChange('password', val)} error={fieldErrors.password} />

                        {error && <p className="text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-100 font-bold">{error}</p>}

                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={submitting} className="w-full py-4 mt-4 bg-primary-dark text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all">
                            {submitting ? 'Authenticating...' : 'Secure Login'}
                        </motion.button>

                        {/* Mobile Toggle */}
                        <div className="lg:hidden text-center mt-6">
                            <p className="text-sm font-bold text-text-muted">New to Baw Baw? <span onClick={toggleMode} className="text-secondary-dark cursor-pointer">Sign Up</span></p>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>
        </div>

        {/* Desktop Overlay Panel */}
        <motion.div 
            initial={false}
            animate={isLogin ? "login" : "signup"}
            variants={panelVariants}
            transition={{ type: "spring", stiffness: 70, damping: 15 }}
            className="hidden lg:flex absolute top-0 right-0 w-1/2 h-full bg-gradient-to-br from-[#3A506B] to-[#2B2D42] text-white flex-col items-center justify-center p-16 text-center shadow-2xl z-20 overflow-hidden"
        >
            <div className="absolute inset-0 z-0">
                <img src="/assets/auth_bg_dogs.png" alt="Premium Dog Background" className="w-full h-full object-cover opacity-20 mix-blend-overlay" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2B2D42] via-transparent to-transparent" />
            </div>

            <div className="relative z-10 flex flex-col items-center max-w-sm">
                <motion.div 
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center mb-8 shadow-inner border border-white/20"
                >
                    {isLogin ? <ShieldCheck size={48} className="text-secondary" /> : <Heart size={48} className="text-secondary" />}
                </motion.div>
                
                <AnimatePresence mode="wait">
                    <motion.div key={isLogin ? 'login-text' : 'signup-text'} variants={formOpacityVariants} initial="hidden" animate="show" exit="hidden">
                        <h2 className="text-5xl font-black mb-6 tracking-tighter">
                            {isLogin ? "New Here?" : "One of Us?"}
                        </h2>
                        <p className="text-lg font-light opacity-80 mb-10 leading-relaxed">
                            {isLogin 
                                ? "Join the movement to rescue, rehabilitate, and protect our furry companions across the nation."
                                : "If you already have a profile in the Baw Baw nexus, log in to continue your journey."
                            }
                        </p>
                        <motion.button 
                            whileHover={{ scale: 1.05 }} 
                            whileTap={{ scale: 0.95 }}
                            onClick={toggleMode}
                            className="px-10 py-4 bg-transparent border-2 border-white rounded-full font-black uppercase text-[10px] tracking-widest hover:bg-white hover:text-[#3A506B] transition-all"
                        >
                            {isLogin ? 'Create Account' : 'Log In Now'}
                        </motion.button>
                    </motion.div>
                </AnimatePresence>
            </div>
        </motion.div>
      </div>
    </div>
  );
};

// Reusable Input Component for Auth
const InputField = ({ icon: Icon, type = "text", label, value, onChange, error }) => (
    <div className="space-y-1 relative group w-full">
        <div className="absolute left-4 top-[30px] -translate-y-1/2 text-primary-dark opacity-40 group-focus-within:opacity-100 group-focus-within:text-secondary-dark transition-all">
            <Icon size={18} />
        </div>
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-[#FAF9F6]/80 border-2 border-slate-50 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-secondary-light focus:bg-white focus:ring-4 focus:ring-secondary-light/10 transition-all shadow-inner-soft font-bold text-sm text-primary-dark placeholder-transparent peer"
            placeholder={label}
        />
        <label className={`absolute left-12 transition-all font-black uppercase tracking-widest pointer-events-none ${value ? 'text-[8px] top-1 text-slate-400 opacity-100' : 'text-xs top-[21px] text-slate-400 opacity-80 peer-focus:text-[8px] peer-focus:top-1 peer-focus:text-secondary-dark peer-focus:opacity-100'}`}>
            {label}
        </label>
        {error && <span className="absolute -bottom-5 left-2 text-[10px] font-bold text-red-500">{error}</span>}
    </div>
);

export default Auth;
