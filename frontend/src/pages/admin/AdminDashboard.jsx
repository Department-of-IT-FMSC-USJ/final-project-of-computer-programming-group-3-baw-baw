import { useState, useEffect, useRef } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, Dog, AlertTriangle, BarChart3, Trash2, 
  Search, Filter, Menu, Bell, Mail, Power, Home, 
  LayoutList, Maximize, FileText, Settings, X,
  Plus, ArrowLeft, ShieldCheck, Check, MapPin, Calendar, Heart, Sparkles
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence, useInView } from 'framer-motion';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('stats');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Modals state
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddPetModal, setShowAddPetModal] = useState(false);
  const [showAddLFModal, setShowAddLFModal] = useState(false);
  
  // Forms state
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', phone: '', district: '', is_admin: false });
  const [newPet, setNewPet] = useState({ name: '', breed: '', contact_phone: '', district: '', city: '', description: '', age_months: 0, gender: 'unknown' });
  const [newLF, setNewLF] = useState({ name: '', breed: '', location: '', district: '', report_date: new Date().toISOString().split('T')[0], status: 'missing', description: '', contact_phone: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchStats = async () => {
    try {
      const s = await api.adminGetStats();
      setStats(s);
    } catch (err) {
      toast.error('Failed to sync platform metrics');
    }
  };

  const fetchData = async (tab) => {
    setLoading(true);
    try {
      let result = [];
      if (tab === 'users') result = await api.adminListUsers();
      else if (tab === 'dogs') result = await api.adminListDogs();
      else if (tab === 'lostFound') result = await api.adminListLostFound();
      setData(result || []);
    } catch (err) {
      toast.error(`Sync error: ${tab} buffer failed`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    if (activeTab !== 'stats') fetchData(activeTab);
  }, [activeTab]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record from the permanent registry?')) return;
    try {
      if (activeTab === 'users') await api.adminDeleteUser(id);
      else if (activeTab === 'dogs') await api.adminDeleteDog(id);
      else if (activeTab === 'lostFound') await api.adminDeleteLostFound(id);
      toast.success('Record purged successfully');
      fetchData(activeTab);
      fetchStats();
    } catch (err) {
      toast.error('Operation failed: ' + err.message);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { is_admin, ...payload } = newUser;
      await api.adminCreateUser(payload, is_admin);
      toast.success('New access point activated');
      setShowAddUserModal(false);
      setNewUser({ name: '', email: '', password: '', phone: '', district: '', is_admin: false });
      if (activeTab === 'users') fetchData('users');
      fetchStats();
    } catch (err) {
      toast.error('Deployment error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePet = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createDog(newPet);
      toast.success('Selling Dog live in market');
      setShowAddPetModal(false);
      setNewPet({ name: '', breed: '', contact_phone: '', district: '', city: '', description: '', age_months: 0, gender: 'unknown' });
      if (activeTab === 'dogs') fetchData('dogs');
      fetchStats();
    } catch (err) {
      toast.error('Stocking failure: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateLF = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createLostFound(newLF);
      toast.success('Safety alert broadcasted');
      setShowAddLFModal(false);
      setNewLF({ name: '', breed: '', location: '', district: '', report_date: new Date().toISOString().split('T')[0], status: 'missing', description: '', contact_phone: '' });
      if (activeTab === 'lostFound') fetchData('lostFound');
      fetchStats();
    } catch (err) {
      toast.error('Broadcast failed: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredData = Array.isArray(data) ? data.filter(item => {
    const searchStr = searchTerm.toLowerCase();
    if (activeTab === 'users') {
      return (item.name?.toLowerCase() || '').includes(searchStr) || (item.email?.toLowerCase() || '').includes(searchStr);
    }
    return (item.name || item.breed || 'Alert').toLowerCase().includes(searchStr);
  }) : [];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        toast.error(`Display error: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const navLinks = [
    { id: 'stats', label: 'Mainframe', icon: <Home size={20} /> },
    { id: 'users', label: 'Nodes / Users', icon: <Users size={20} /> },
    { id: 'dogs', label: 'Selling Dogs', icon: <Dog size={20} /> },
    { id: 'lostFound', label: 'Incident Desk', icon: <AlertTriangle size={20} /> },
  ];

  // Variants for staggered lists
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 12 } }
  };

  const headerVariants = {
    hidden: { opacity: 0, x: -30 },
    show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="flex h-screen bg-[#FAF9F6] overflow-hidden font-sans text-text-main selection:bg-[#3A506B] selection:text-white">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-md transition-all"
              onClick={() => setSidebarOpen(false)}
            />
        )}
      </AnimatePresence>

      {/* Sidebar with Slide Animation */}
      <motion.aside 
        initial={false}
        animate={{ x: sidebarOpen ? 0 : (window.innerWidth < 1024 ? -300 : 0) }}
        className={`fixed lg:static top-0 bottom-0 left-0 w-72 bg-white border-r border-gray-100 z-50 flex flex-col shadow-2xl lg:shadow-soft transition-transform duration-500 ease-ultra-smooth`}
      >
        {/* Brand Logo - Aligned with Navbar */}
        <div className="h-24 flex items-center justify-between lg:justify-start px-8 border-b border-gray-50 bg-[#FAF9F6]/30">
          <Link to="/home" className="flex items-center gap-3 group">
            <motion.div 
               whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
               className="text-3xl filter drop-shadow-sm"
            >🐾</motion.div>
            <span className="text-2xl font-black tracking-tighter text-[#3A506B] group-hover:tracking-normal transition-all duration-500 drop-shadow-sm">
               Baw Baw
            </span>
          </Link>
          <button className="lg:hidden text-gray-500 hover:text-primary-dark transition-colors" onClick={() => setSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        {/* Admin Profile Area */}
        <div className="p-10 pb-6 flex items-center gap-5">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#3A506B] to-[#6B7A8F] p-[2px] shadow-lg shadow-slate-200"
          >
            <div className="w-full h-full bg-white rounded-[13px] flex items-center justify-center text-[#3A506B] font-black text-2xl border-2 border-white uppercase italic tracking-tighter">
              {(user?.name?.[0] || 'A')}
            </div>
          </motion.div>
          <div className="flex flex-col">
            <motion.span 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="font-black text-[#2B2D42] text-sm tracking-tight leading-none"
            >
              {user?.name || 'Administrator'}
            </motion.span>
            <span className="text-[10px] font-black text-[#E5A910] uppercase tracking-[0.25em] mt-2 flex items-center gap-1.5 opacity-80">
              System Root <div className="w-2 h-2 rounded-full bg-[#E5A910] animate-ping" />
            </span>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 overflow-y-auto pt-8 pb-8 px-5 custom-scrollbar">
          <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] mb-8 px-4 opacity-50">Active Modules</p>
          <ul className="space-y-3">
            {navLinks.map((link) => (
              <li key={link.id}>
                <motion.button
                  whileHover={{ x: 6 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => { setActiveTab(link.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-[13px] font-black transition-all duration-500 ${
                    activeTab === link.id
                      ? 'text-[#3A506B] bg-slate-50 border-r-8 border-[#3A506B] shadow-sm'
                      : 'text-gray-400 hover:text-[#3A506B] hover:bg-gray-50'
                  }`}
                >
                  <span className={`p-2 rounded-xl transition-all duration-500 ${activeTab === link.id ? 'bg-[#3A506B] text-white shadow-lg' : 'text-gray-400'}`}>
                    {link.icon}
                  </span>
                  {link.label}
                </motion.button>
              </li>
            ))}
          </ul>

          <div className="mt-16 px-3">
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.25em] mb-8 px-2 opacity-40">System Bridge</p>
            <Link 
              to="/home" 
              className="group w-full flex items-center gap-4 px-5 py-5 rounded-2xl text-[13px] font-black text-gray-600 bg-white hover:bg-[#FAF9F6] border border-gray-100 hover:border-[#3A506B]/30 transition-all shadow-soft"
            >
              <ArrowLeft size={20} className="text-[#3A506B] group-hover:-translate-x-1 transition-transform" />
              Exit Console
            </Link>
            <motion.button
               whileHover={{ scale: 1.02, y: -2 }}
               whileTap={{ scale: 0.98 }}
               onClick={() => {
                  if (activeTab === 'users') setShowAddUserModal(true);
                  else if (activeTab === 'dogs') setShowAddPetModal(true);
                  else if (activeTab === 'lostFound') setShowAddLFModal(true);
                  else setShowAddUserModal(true);
               }}
               className="mt-6 w-full py-5 bg-[#E5A910] text-white text-[11px] font-black uppercase tracking-[0.25em] rounded-2xl shadow-xl shadow-yellow-100 hover:shadow-2xl hover:bg-[#B38B22] transition-all flex items-center justify-center gap-3"
            >
              <Sparkles size={18} className="animate-pulse" /> Add New Node
            </motion.button>
          </div>
        </nav>
      </motion.aside>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full relative">
        {/* Global Action Bar */}
        <header className="h-24 bg-white/80 backdrop-blur-xl flex items-center justify-between px-8 lg:px-16 shadow-inner-soft z-30 border-b border-gray-100/50 transition-all">
          <div className="flex items-center gap-8">
            <button 
              className="lg:hidden p-3 text-[#3A506B] hover:bg-gray-50 rounded-2xl transition-all shadow-sm active:scale-95"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={26} />
            </button>
            <div className="hidden lg:flex items-center gap-4 bg-[#FAF9F6] px-8 py-3 rounded-full border border-gray-100 focus-within:border-[#3A506B]/40 focus-within:ring-4 focus-within:ring-slate-100 transition-all duration-500 shadow-inner">
              <Search size={20} className="text-gray-400" />
              <input 
                type="text" 
                placeholder="Deep scanning platform database..." 
                className="bg-transparent border-none outline-none text-sm w-56 focus:w-96 font-medium transition-all duration-700 placeholder:opacity-50" 
              />
            </div>
          </div>
          <div className="flex items-center gap-8">
            <Link to="/home" className="hidden sm:flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.15em] text-[#3A506B] bg-slate-50 px-6 py-3 rounded-full border border-[#3A506B]/10 hover:bg-white transition-all shadow-sm hover:shadow-md">
               <ArrowLeft size={14} /> Back to Web
            </Link>
            <div className="h-10 w-[1.5px] bg-slate-100 rounded-full" />
            <div className="flex items-center gap-5">
               <motion.button whileHover={{ y: -2 }} className="text-gray-400 hover:text-[#3A506B] transition-colors p-2" onClick={toggleFullscreen}>
                 <Maximize size={22} />
               </motion.button>
               <motion.button whileHover={{ scale: 1.1 }} className="text-gray-400 hover:text-[#3A506B] transition-colors relative p-2">
                 <Bell size={22} />
                 <span className="absolute top-1 right-1 w-3 h-3 rounded-full bg-[#E5A910] border-[3px] border-white shadow-sm" />
               </motion.button>
               <motion.button 
                 whileHover={{ scale: 1.05, rotate: 5 }}
                 onClick={handleLogout} 
                 className="w-12 h-12 flex items-center justify-center rounded-2xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100/30 ml-2" title="Terminate Session">
                 <Power size={22} />
               </motion.button>
            </div>
          </div>
        </header>

        {/* Dynamic Canvas Area */}
        <main className="flex-1 overflow-y-auto p-8 md:p-16 w-full bg-[#FAF9F6] custom-scrollbar">
          {/* Module Transition Header */}
          <motion.div 
            variants={headerVariants}
            initial="hidden"
            animate="show"
            className="flex flex-col xl:flex-row items-start xl:items-center justify-between mb-16 gap-10"
          >
            <div className="space-y-4">
               <motion.p 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                 className="text-[11px] font-black text-[#E5A910] uppercase tracking-[0.5em] opacity-60 ml-1"
               >Authorized Workspace Access</motion.p>
               <h2 className="text-5xl font-black flex items-center gap-6 text-[#2B2D42] tracking-tighter leading-none">
                  <motion.span 
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="bg-white p-4 text-[#3A506B] rounded-3xl shadow-xl border border-gray-50 flex items-center justify-center"
                  >
                    {navLinks.find(n => n.id === activeTab)?.icon || <Home size={32} />}
                  </motion.span>
                  {navLinks.find(n => n.id === activeTab)?.label || 'Console Grid'}
               </h2>
            </div>
            
            <div className="flex gap-5 w-full xl:w-auto">
               <AnimatePresence mode="wait">
                 {activeTab !== 'stats' && (
                   <motion.button 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ scale: 1.03, y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      if (activeTab === 'users') setShowAddUserModal(true);
                      else if (activeTab === 'dogs') setShowAddPetModal(true);
                      else if (activeTab === 'lostFound') setShowAddLFModal(true);
                    }}
                    className="bg-[#3A506B] text-white px-10 py-5 rounded-[22px] text-xs font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 hover:bg-[#32455e] transition-all flex items-center justify-center gap-3 flex-1 xl:flex-none border border-[#3A506B]/20"
                   >
                     <Plus size={22} className="stroke-[3px]" /> Inject Data
                   </motion.button>
                 )}
               </AnimatePresence>
               <motion.button 
                whileHover={{ rotate: 15 }}
                className="bg-white text-gray-500 p-5 rounded-[22px] shadow-soft border border-gray-100 hover:text-[#3A506B] transition-all"
               >
                 <Settings size={22} />
               </motion.button>
            </div>
          </motion.div>

          {activeTab === 'stats' ? (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10 mb-20"
            >
              {/* Metric Card 1 - Users */}
              <motion.div variants={itemVariants} className="bg-gradient-to-br from-[#3A506B] to-[#6B7A8F] rounded-[40px] p-10 text-white shadow-3xl shadow-slate-200 relative overflow-hidden group">
                <CardAccents />
                <div className="relative z-10 flex flex-col h-full min-h-[160px]">
                  <div className="flex items-center justify-between mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xl border border-white/20 shadow-lg group-hover:scale-110 transition-transform duration-500">
                        <Users size={32} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] bg-white/10 px-4 py-2 rounded-full border border-white/10">Registry Nodes</span>
                  </div>
                  <motion.p 
                    initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                    className="text-6xl font-black mb-2 tracking-tighter"
                  >{stats?.users || 0}</motion.p>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mt-auto border-t border-white/10 pt-4">Global Network Accounts</p>
                </div>
              </motion.div>

              {/* Metric Card 2 - Selling Dogs */}
              <motion.div variants={itemVariants} className="bg-gradient-to-br from-[#E5A910] to-[#F5CB5C] rounded-[40px] p-10 text-white shadow-3xl shadow-yellow-100 relative overflow-hidden group">
                <CardAccents />
                <div className="relative z-10 flex flex-col h-full min-h-[160px]">
                  <div className="flex items-center justify-between mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xl border border-white/20 shadow-lg group-hover:scale-110 transition-transform duration-500">
                        <Dog size={32} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] bg-white/10 px-4 py-2 rounded-full border border-white/10">Market Buffer</span>
                  </div>
                  <motion.p 
                    initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                    className="text-6xl font-black mb-2 tracking-tighter"
                  >{stats?.dogs || 0}</motion.p>
                  <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-auto border-t border-white/10 pt-4">Verified Listing Records</p>
                </div>
              </motion.div>

              {/* Metric Card 3 - Alerts */}
              <motion.div variants={itemVariants} className="bg-gradient-to-br from-[#8E9AAF] to-[#2B2D42] rounded-[40px] p-10 text-white shadow-3xl shadow-slate-300 relative overflow-hidden group">
                <CardAccents />
                <div className="relative z-10 flex flex-col h-full min-h-[160px]">
                  <div className="flex items-center justify-between mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xl border border-white/20 shadow-lg group-hover:scale-110 transition-transform duration-500">
                        <AlertTriangle size={32} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] bg-white/10 px-4 py-2 rounded-full border border-white/10">Emergency Hub</span>
                  </div>
                  <motion.p 
                    initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                    className="text-6xl font-black mb-2 tracking-tighter"
                  >{stats?.lostFound || 0}</motion.p>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mt-auto border-t border-white/10 pt-4">Incident Priority Queue</p>
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div 
               initial={{ opacity: 0, y: 40 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.8 }}
               className="flex flex-col gap-8"
            >
              <div className="bg-white rounded-[44px] shadow-float border border-white p-2">
                <div className="p-8 border-b border-gray-50 flex flex-col xl:flex-row items-center justify-between gap-8 bg-[#FAF9F6]/20 rounded-t-[40px]">
                  <div className="flex items-center gap-4 ml-4">
                     <span className="w-3 h-3 rounded-full bg-[#E5A910] animate-pulse" />
                     <h3 className="font-black text-[#2B2D42] uppercase text-xs tracking-[0.4em]">Resource Table Cluster</h3>
                  </div>
                  <div className="relative w-full xl:w-96 group">
                    <input 
                      type="text"
                      className="w-full pl-14 pr-8 py-4 text-sm border-2 border-slate-50 bg-[#FAF9F6]/50 rounded-3xl group-focus-within:border-[#3A506B]/30 group-focus-within:bg-white outline-none transition-all placeholder:text-gray-400 font-bold tracking-tight shadow-inner-soft"
                      placeholder="Input search criteria..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#3A506B] transition-colors" size={20} />
                  </div>
                </div>

                <div className="overflow-x-auto w-full px-2 pb-6">
                  <table className="w-full text-left border-collapse min-w-[900px]">
                    <thead>
                      <tr className="bg-white text-[11px] uppercase font-black text-gray-400 tracking-[0.25em]">
                        <th className="px-10 py-8 italic opacity-60">ID Tag</th>
                        <th className="px-10 py-8">Entity Analysis</th>
                        <th className="px-10 py-8">Trust Integrity</th>
                        <th className="px-10 py-8 text-right pr-12">Action Panel</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      <AnimatePresence mode="popLayout">
                        {filteredData.map((item, index) => (
                          <motion.tr 
                            layout
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: index * 0.05 }}
                            key={item.id} 
                            className="bg-white hover:bg-[#FAF9F6]/80 transition-all duration-300 group rounded-2xl"
                          >
                            <td className="px-10 py-7 text-xs font-black text-slate-300 font-mono">#{item.id.toString().padStart(6, '0')}</td>
                            <td className="px-10 py-7">
                              <div className="flex items-center gap-5">
                                <motion.div 
                                  whileHover={{ rotate: 360, scale: 1.1 }}
                                  transition={{ duration: 0.8 }}
                                  className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-50 flex items-center justify-center text-[#3A506B] font-black shadow-soft group-hover:border-[#3A506B]/20 transition-all"
                                >
                                  {(item.name?.[0] || 'X').toUpperCase()}
                                </motion.div>
                                <div className="flex flex-col">
                                  <span className="text-[15px] font-black text-[#2B2D42] tracking-tighter">
                                    {activeTab === 'users' ? item.name : (item.name || item.breed || 'System Alert')}
                                  </span>
                                  <span className="text-[11px] font-bold text-gray-400 opacity-80 uppercase tracking-widest mt-0.5">
                                    {activeTab === 'users' ? item.email : (item.owner?.name || item.user?.name || 'Platform Overseer')}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="px-10 py-7">
                              <div className="flex flex-col gap-2 items-start">
                                {activeTab === 'users' ? (
                                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] ${item.is_admin ? 'bg-slate-100 text-[#3A506B] border border-slate-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                                    {item.is_admin ? 'Root Administrator' : 'Standard Network User'}
                                  </span>
                                ) : (
                                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] ${item.status === 'found' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-[#E5A910]/15 text-[#E5A910] border border-[#E5A910]/20'}`}>
                                    {item.status || 'Active Protocol'}
                                  </span>
                                )}
                                <div className="flex items-center gap-2 ml-1">
                                    <Calendar size={10} className="text-gray-300" />
                                    <span className="text-[10px] text-gray-300 font-black uppercase tracking-widest">
                                      {new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                </div>
                              </div>
                            </td>
                            <td className="px-10 py-7 text-right pr-12">
                              <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-500">
                                <motion.button whileHover={{ scale: 1.1 }} className="p-3 bg-white text-gray-400 hover:text-[#3A506B] hover:shadow-float rounded-xl transition-all border border-gray-100">
                                  <FileText size={18} />
                                </motion.button>
                                <motion.button 
                                  whileHover={{ scale: 1.1, rotate: -5 }}
                                  onClick={() => handleDelete(item.id)}
                                  className="p-3 bg-red-50 text-red-300 hover:bg-red-500 hover:text-white rounded-xl transition-all border border-red-100 group/trash"
                                >
                                  <Trash2 size={18} />
                                </motion.button>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                      {filteredData.length === 0 && !loading && (
                        <tr>
                          <td colSpan="4" className="px-10 py-32 text-center">
                             <motion.div 
                               initial={{ opacity: 0, scale: 0.8 }}
                               animate={{ opacity: 1, scale: 1 }}
                               className="flex flex-col items-center gap-6"
                             >
                                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                                    <Search size={48} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-lg font-black tracking-tighter text-[#2B2D42]">No matching data packets detected</p>
                                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Broaden your search parameters</p>
                                </div>
                             </motion.div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Decorative Floating Illustration Placeholder at bottom */}
              <div className="flex justify-center py-10 opacity-20 select-none pointer-events-none">
                 <motion.div 
                   animate={{ y: [0, -20, 0], rotate: [0, 5, -5, 0] }}
                   transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                   className="flex flex-col items-center gap-4"
                 >
                    <div className="w-40 h-40 bg-gradient-to-tr from-[#3A506B]/20 to-transparent rounded-full border-2 border-dashed border-[#3A506B]/30" />
                    <p className="text-[11px] font-black uppercase tracking-[0.5em] text-[#3A506B]">Baw Baw Control Grid v2.0</p>
                 </motion.div>
              </div>
            </motion.div>
          )}
        </main>
      </div>

      {/* Admin Protected Modals (Themed and Animated) */}
      <ModalComponent 
        show={showAddUserModal} 
        onClose={() => setShowAddUserModal(false)}
        title="Access Matrix Configuration"
        subtitle="Identity Protocol Deployment"
        icon={<Users size={32} />}
        gradient="from-[#3A506B] to-[#6B7A8F]"
        color="#3A506B"
      >
        <form onSubmit={handleCreateUser} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <ThemedInput label="Designated Name" value={newUser.name} onChange={v => setNewUser({...newUser, name: v})} color="#3A506B" />
             <ThemedInput label="Network Email" value={newUser.email} onChange={v => setNewUser({...newUser, email: v})} color="#3A506B" type="email" />
          </div>
          <div className="grid grid-cols-2 gap-6">
             <ThemedInput label="Encryption Key" value={newUser.password} onChange={v => setNewUser({...newUser, password: v})} color="#3A506B" type="password" />
             <div className="space-y-3">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">Node Level</label>
              <select className="w-full px-6 py-5 bg-[#FAF9F6] border-2 border-slate-100 focus:border-[#3A506B]/30 rounded-3xl outline-none font-black text-sm transition-all shadow-inner-soft" value={newUser.is_admin ? 'admin' : 'user'} onChange={e => setNewUser({...newUser, is_admin: e.target.value === 'admin'})}>
                <option value="user">Platform Node (Standard)</option>
                <option value="admin">System Overseer (Root)</option>
              </select>
            </div>
          </div>
          <motion.button 
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            disabled={submitting} type="submit" 
            className="w-full py-6 bg-[#3A506B] text-white font-black uppercase tracking-[0.3em] rounded-3xl shadow-2xl shadow-slate-100 hover:shadow-slate-300 transition-all mt-6"
          >
            {submitting ? 'Initializing...' : 'Seal & Deploy Access'}
          </motion.button>
        </form>
      </ModalComponent>

      <ModalComponent 
        show={showAddPetModal} 
        onClose={() => setShowAddPetModal(false)}
        title="Selling Dog Registry"
        subtitle="Live Market Asset Creation"
        icon={<Dog size={32} />}
        gradient="from-[#E5A910] to-[#F5CB5C]"
        color="#E5A910"
      >
        <form onSubmit={handleCreatePet} className="space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar px-1">
          <div className="grid grid-cols-2 gap-6">
             <ThemedInput label="Pet Identifier" value={newPet.name} onChange={v => setNewPet({...newPet, name: v})} color="#E5A910" />
             <ThemedInput label="Validated Breed" value={newPet.breed} onChange={v => setNewPet({...newPet, breed: v})} color="#E5A910" />
          </div>
          <div className="grid grid-cols-2 gap-6">
             <ThemedInput label="Chronos Index (Months)" value={newPet.age_months} onChange={v => setNewPet({...newPet, age_months: parseInt(v) || 0})} color="#E5A910" type="number" />
             <div className="space-y-3">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">Bio-Gender</label>
              <select className="w-full px-6 py-5 bg-[#FAF9F6] border-2 border-slate-100 focus:border-[#E5A910]/30 rounded-3xl outline-none font-black text-sm transition-all shadow-inner-soft" value={newPet.gender} onChange={e => setNewPet({...newPet, gender: e.target.value})}>
                <option value="unknown">Unspecified</option>
                <option value="male">Alpha Male</option>
                <option value="female">Alpha Female</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
             <ThemedInput label="Geographic Sector" value={newPet.district} onChange={v => setNewPet({...newPet, district: v})} color="#E5A910" />
             <ThemedInput label="Direct Comms Line" value={newPet.contact_phone} onChange={v => setNewPet({...newPet, contact_phone: v})} color="#E5A910" />
          </div>
          <div className="space-y-3">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">Public Briefing</label>
            <textarea className="w-full px-6 py-5 bg-[#FAF9F6] border-2 border-slate-100 focus:border-[#E5A910]/30 rounded-3xl outline-none font-black text-sm min-h-[120px] transition-all shadow-inner-soft placeholder:italic" value={newPet.description} onChange={e => setNewPet({...newPet, description: e.target.value})} placeholder="Describe the asset attributes..." />
          </div>
          <motion.button 
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            disabled={submitting} type="submit" 
            className="w-full py-6 bg-[#E5A910] text-white font-black uppercase tracking-[0.3em] rounded-3xl shadow-2xl shadow-yellow-100 hover:shadow-yellow-200 transition-all active:scale-95"
          >
            {submitting ? 'Encrypting Log...' : 'Authorize Market Listing'}
          </motion.button>
        </form>
      </ModalComponent>

      <ModalComponent 
        show={showAddLFModal} 
        onClose={() => setShowAddLFModal(false)}
        title="Safety Protocol Broadcast"
        subtitle="Critical Incident Matrix Entry"
        icon={<AlertTriangle size={32} />}
        gradient="from-[#8E9AAF] to-[#2B2D42]"
        color="#2B2D42"
      >
        <form onSubmit={handleCreateLF} className="space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar px-1">
          <div className="grid grid-cols-2 gap-6">
             <ThemedInput label="Subject Code" value={newLF.name} onChange={v => setNewLF({...newLF, name: v})} color="#2B2D42" />
             <ThemedInput label="Observed Breed" value={newLF.breed} onChange={v => setNewLF({...newLF, breed: v})} color="#2B2D42" />
          </div>
          <div className="grid grid-cols-2 gap-6">
             <div className="space-y-3">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">Alert Priority</label>
              <select className="w-full px-6 py-5 bg-[#FAF9F6] border-2 border-slate-100 focus:border-slate-300 rounded-3xl outline-none font-black text-sm transition-all shadow-inner-soft" value={newLF.status} onChange={e => setNewLF({...newLF, status: e.target.value})}>
                <option value="missing">🟥 CRITICAL MISSING</option>
                <option value="found">🟩 LOCAL SIGHTED</option>
              </select>
            </div>
            <ThemedInput label="Incident Sync Point" value={newLF.report_date} onChange={v => setNewLF({...newLF, report_date: v})} color="#2B2D42" type="date" />
          </div>
          <div className="grid grid-cols-2 gap-6">
             <ThemedInput label="Sector District" value={newLF.district} onChange={v => setNewLF({...newLF, district: v})} color="#2B2D42" />
             <ThemedInput label="Last Precise Log" value={newLF.location} onChange={v => setNewLF({...newLF, location: v})} color="#2B2D42" />
          </div>
          <ThemedInput label="Verification Contact" value={newLF.contact_phone} onChange={v => setNewLF({...newLF, contact_phone: v})} color="#2B2D42" />
          <motion.button 
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            disabled={submitting} type="submit" 
            className="w-full py-6 bg-[#2B2D42] text-white font-black uppercase tracking-[0.3em] rounded-3xl shadow-2xl shadow-slate-200 hover:shadow-slate-400 transition-all active:scale-95"
          >
            {submitting ? 'Uploading Feed...' : 'Initiate Safety Broadcast'}
          </motion.button>
        </form>
      </ModalComponent>
    </div>
  );
};

// --- Reusable Themed Components ---

const ModalComponent = ({ show, onClose, title, subtitle, icon, gradient, color, children }) => (
  <AnimatePresence>
    {show && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
          onClick={onClose} className="absolute inset-0 bg-[#2B2D42]/70 backdrop-blur-xl" 
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.8, y: 50, rotateX: 10 }} 
          animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }} 
          exit={{ opacity: 0, scale: 0.8, y: 50, rotateX: 10 }} 
          transition={{ type: 'spring', damping: 20, stiffness: 100 }}
          className="relative w-full max-w-2xl bg-white rounded-[56px] shadow-3xl overflow-hidden border-4 border-white"
        >
          <div className={`bg-gradient-to-r ${gradient} p-12 text-white relative`}>
            <button onClick={onClose} className="absolute top-8 right-8 p-3 bg-white/20 hover:bg-white/40 rounded-full transition-all active:scale-75">
                <X size={24} />
            </button>
            <div className="flex items-center gap-8">
              <motion.div 
                initial={{ rotate: -90, scale: 0.5 }} animate={{ rotate: 0, scale: 1 }}
                className="p-6 bg-white/20 rounded-[32px] backdrop-blur-2xl border border-white/40 shadow-2xl"
              >
                {icon}
              </motion.div>
              <div>
                <h3 className="text-3xl font-black tracking-tighter leading-none">{title}</h3>
                <p className="text-white/70 text-sm font-black mt-3 uppercase tracking-[0.4em] italic mb-1">{subtitle}</p>
              </div>
            </div>
          </div>
          <div className="p-12 pt-10 bg-white">
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const ThemedInput = ({ label, value, onChange, color, type = "text" }) => (
  <div className="space-y-3">
    <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2 opacity-60">{label}</label>
    <motion.input 
      whileFocus={{ y: -2 }}
      required 
      type={type} 
      className="w-full px-6 py-5 bg-[#FAF9F6] border-2 border-slate-100 focus:bg-white rounded-[22px] outline-none font-black text-sm transition-all shadow-inner-soft" 
      style={{ focusBorderColor: `${color}40` }}
      value={value} 
      onChange={e => onChange(e.target.value)} 
    />
  </div>
);

const CardAccents = () => (
    <div className="absolute right-0 bottom-0 pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity duration-700">
      <svg width="250" height="250" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="90" cy="90" r="50" fill="white" />
        <circle cx="10" cy="10" r="40" fill="white" />
        <path d="M0 50 Q 50 0 100 50 T 0 50" fill="white" opacity="0.5" />
      </svg>
    </div>
);

export default AdminDashboard;
