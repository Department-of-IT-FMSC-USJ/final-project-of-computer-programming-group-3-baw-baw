import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, AlertTriangle, Phone, Search, Filter, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { api } from '../lib/api';
import CustomSelect from '../components/CustomSelect';

const formatDate = (rawDate) => {
  if (!rawDate) return '-';
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return rawDate;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const statusLabel = (status) => (status === 'found' ? 'Found' : 'Missing');

const LostAndFound = () => {
  const [alerts, setAlerts] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [district, setDistrict] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAlerts = async ({ districtValue, statusValue }) => {
    try {
      setLoading(true);
      setError('');
      const response = await api.listLostFound({
        district: districtValue || undefined,
        status: statusValue || undefined,
        limit: 100,
      });
      setAlerts(response.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const districtValues = await api.listLostFoundDistricts();
        setDistricts(districtValues || []);
      } catch {
        setDistricts([]);
      }

      await loadAlerts({ districtValue: '', statusValue: '' });
    };

    bootstrap();
  }, []);

  useEffect(() => {
    loadAlerts({ districtValue: district, statusValue: status });
  }, [district, status]);

  const emptyStateText = useMemo(() => {
    if (district || status) return 'No alerts match the selected filters.';
    return 'No active alerts right now.';
  }, [district, status]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.12 }
    }
  };

  const alertVariants = {
    hidden: { opacity: 0, x: -25, scale: 0.95 },
    show: { opacity: 1, x: 0, scale: 1, transition: { type: "spring", stiffness: 100, damping: 12 } }
  };

  return (
    <div className="flex flex-col gap-12 py-8 relative w-full h-full">
      <motion.section 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row justify-between items-center gap-10 max-w-6xl mx-auto w-full"
      >
        <div className="space-y-6 max-w-xl text-center lg:text-left">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-5xl font-black text-primary-dark tracking-tighter flex items-center justify-center lg:justify-start gap-5"
          >
            <AlertTriangle className="text-[#E05252] animate-pulse" size={48} /> Lost & Found
          </motion.h1>
          <p className="text-xl text-text-muted font-light leading-relaxed">
            Immediate community broadcasts to reunite missing pups with their loving families. Every second counts.
          </p>
        </div>

        <motion.div 
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center justify-center"
        >
          <Link
            to="/lost-and-found/manage"
            className="group relative inline-flex items-center justify-center px-8 py-4 text-sm font-bold tracking-widest text-white transition-all duration-300 bg-[#E05252] rounded-full shadow-float hover:shadow-xl hover:-translate-y-1"
          >
            <Plus size={20} className="mr-2" /> Broadcast Alert
          </Link>
        </motion.div>
      </motion.section>

      <motion.section 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        className="max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <CustomSelect
            value={district}
            onChange={setDistrict}
            options={districts.map((d) => ({ value: d, label: d }))}
            placeholder="All Sectors / Districts"
            icon={MapPin}
        />

        <CustomSelect
            value={status}
            onChange={setStatus}
            options={[
                { value: "missing", label: "🔴 Critical: Missing" },
                { value: "found", label: "🟢 Update: Found" }
            ]}
            placeholder="Priority Level / Statuses"
            icon={Filter}
        />
      </motion.section>

      {loading && <div className="flex flex-col items-center gap-4 py-20 opacity-30"><div className="w-12 h-12 border-4 border-primary-dark/20 border-t-[#E05252] rounded-full animate-spin" /><p className="font-black uppercase tracking-widest text-xs">Scanning Feed...</p></div>}
      {error && <p className="text-center text-red-600 bg-red-50 p-6 rounded-3xl border border-red-100">{error}</p>}
      
      {!loading && !error && alerts.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 opacity-30 flex flex-col items-center gap-6">
            <Search size={64} />
            <p className="text-2xl font-black uppercase tracking-widest">{emptyStateText}</p>
        </motion.div>
      )}

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pt-4"
      >
        {alerts.map((dog, idx) => (
          <motion.div
            key={dog.id}
            variants={alertVariants}
            whileHover={{ y: -8, scale: 1.02 }}
            className="glass-panel flex flex-col relative rounded-[2.5rem] shadow-float hover:shadow-4xl transition-all duration-500 border border-white overflow-hidden group"
          >
            <motion.div 
               animate={dog.status === 'missing' ? { scale: [1, 1.03, 1] } : {}}
               transition={{ duration: 2, repeat: Infinity }}
               className={`absolute top-6 left-6 px-5 py-2 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] text-white shadow-xl z-20 ${dog.status === 'missing' ? 'bg-[#E05252]' : 'bg-[#4CAF50]'}`}
            >
              {statusLabel(dog.status)}
            </motion.div>

            <div className="h-64 overflow-hidden bg-slate-50 flex items-center justify-center text-slate-200 relative">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-100/50 to-transparent" />
              <AlertTriangle size={80} strokeWidth={1} />
              <div className="absolute bottom-6 left-8 right-8 py-3 bg-white/80 backdrop-blur-md rounded-2xl border border-white shadow-lg text-[11px] font-black text-primary-dark tracking-widest uppercase text-center opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-500">
                 Identified: {dog.breed}
              </div>
            </div>

            <div className="p-10 flex flex-col gap-6 bg-white/40 backdrop-blur-sm flex-1">
              <h2 className="text-3xl font-black text-[#2B2D42] tracking-tighter leading-none">{dog.name}</h2>
              
              <div className="space-y-4 text-text-muted font-bold text-sm">
                <div className="flex items-start gap-4 p-4 bg-white/60 rounded-2xl border border-white shadow-inner-soft">
                    <div className="p-2.5 bg-primary-light/10 text-primary-dark rounded-xl"><MapPin size={20} /></div>
                    <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-widest opacity-50 block mb-1">Last Contact</span>
                        <span className="text-sm tracking-tight text-[#3A506B]">{dog.location} • {dog.district}</span>
                    </div>
                </div>
                <div className="flex items-center gap-4 px-2">
                    <Calendar size={18} className="text-secondary opacity-60" /> 
                    <span className="text-xs opacity-70 tracking-tight">Sync Point: {formatDate(dog.report_date)}</span>
                </div>
              </div>

              <div className="mt-auto pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                        if (dog.contact_phone) window.location.href = `tel:${dog.contact_phone}`;
                    }}
                    className="w-full py-5 rounded-2xl bg-white border-4 border-slate-50 text-primary-dark font-black uppercase text-[11px] tracking-[0.25em] hover:bg-[#3A506B] hover:text-white hover:border-[#3A506B] hover:shadow-2xl transition-all duration-500 shadow-sm"
                  >
                    Transmit Information
                  </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default LostAndFound;
