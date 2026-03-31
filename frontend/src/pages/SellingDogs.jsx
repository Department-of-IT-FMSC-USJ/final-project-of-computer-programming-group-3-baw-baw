import { useEffect, useMemo, useState } from 'react';
import { Phone, User, Filter, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuth } from '../context/AuthContext';
import { api, toPublicImageUrl } from '../lib/api';
import CustomSelect from '../components/CustomSelect';

const SellingDogs = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [dogs, setDogs] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [district, setDistrict] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestingDogId, setRequestingDogId] = useState(null);
  const [requestModalDog, setRequestModalDog] = useState(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestError, setRequestError] = useState('');

  const loadDogs = async (selectedDistrict) => {
    try {
      setLoading(true);
      setError('');
      const response = await api.listDogs({ district: selectedDistrict || undefined, available_only: true, limit: 100 });
      setDogs(response.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load dogs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const districtValues = await api.listDogDistricts();
        setDistricts(districtValues || []);
      } catch {
        setDistricts([]);
      }
      await loadDogs('');
    };

    bootstrap();
  }, []);

  useEffect(() => {
    loadDogs(district);
  }, [district]);

  const canRequestAdoption = (dog) => {
    if (!isAuthenticated) return true;
    return dog.owner?.id !== user?.id;
  };

  const handleAdoptionRequest = async (dog) => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    if (dog.owner?.id === user?.id) {
      setRequestError('You cannot request adoption for your own listing.');
      return;
    }
    setRequestModalDog(dog);
    setRequestMessage('I am interested in adopting this dog.');
    setRequestError('');
  };

  const submitAdoptionRequest = async (e) => {
    e.preventDefault();
    if (!requestModalDog) return;

    try {
      setRequestingDogId(requestModalDog.id);
      setRequestError('');
      await api.createAdoptionRequest({
        dog_id: requestModalDog.id,
        message: requestMessage.trim() || null,
      });
      setRequestModalDog(null);
      setRequestMessage('');
    } catch (err) {
      setRequestError(err.message || 'Failed to submit request');
    } finally {
      setRequestingDogId(null);
    }
  };

  const emptyStateText = useMemo(() => {
    if (district) return `No dogs found in ${district}.`;
    return 'No dogs available right now.';
  }, [district]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 30 },
    show: { 
      opacity: 1, 
      scale: 1, 
      y: 0, 
      transition: { type: "spring", stiffness: 100, damping: 15 } 
    }
  };

  return (
    <div className="flex flex-col gap-12 py-8">
      <motion.section 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto space-y-6"
      >
        <h1 className="text-5xl font-black text-primary-dark tracking-tighter">Available for <span className="text-secondary-dark italic">Adoption</span></h1>
        <p className="text-xl text-text-muted leading-relaxed font-light">
          Browse dogs looking for a home and submit an adoption request directly through the platform.
        </p>

        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="max-w-sm mx-auto pt-4 relative group"
        >
          <CustomSelect
            value={district}
            onChange={setDistrict}
            options={districts.map((d) => ({ value: d, label: d }))}
            placeholder="All Regions / Districts"
            icon={Filter}
          />
        </motion.div>
      </motion.section>

      {loading && <div className="flex flex-col items-center gap-4 py-20 opacity-30"><div className="w-12 h-12 border-4 border-primary-dark/20 border-t-primary-dark rounded-full animate-spin" /><p className="font-black uppercase tracking-widest text-xs">Syncing Registry...</p></div>}
      {error && <p className="text-center text-red-600 bg-red-50 p-4 rounded-2xl border border-red-100">{error}</p>}

      {!loading && !error && dogs.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <p className="text-2xl font-black text-slate-200 uppercase tracking-tighter">{emptyStateText}</p>
        </motion.div>
      )}

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10"
      >
        {dogs.map((dog, idx) => {
          const primaryImage = dog.images?.find((img) => img.is_primary) || dog.images?.[0];
          return (
            <motion.div
              key={dog.id}
              variants={cardVariants}
              whileHover={{ y: -12 }}
              className="glass-panel flex flex-col rounded-[2.5rem] overflow-hidden shadow-soft hover:shadow-4xl transition-all duration-500 border border-white group"
            >
              <div className="h-72 overflow-hidden relative">
                <img
                  src={toPublicImageUrl(primaryImage?.image_url)}
                  alt={dog.name}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                />
                <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-xl px-5 py-2 rounded-2xl shadow-xl text-[10px] font-black uppercase tracking-widest text-primary-dark border border-white">
                  {dog.breed}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <div className="p-8 flex flex-col gap-5 flex-1 bg-white/30 backdrop-blur-sm">
                <div className="flex justify-between items-start">
                    <h2 className="text-3xl font-black text-[#2B2D42] tracking-tighter">{dog.name}</h2>
                    <div className="p-2 bg-secondary-light/10 text-secondary-dark rounded-xl"><Heart size={18} /></div>
                </div>
                
                <div className="space-y-3 text-text-muted font-bold text-sm">
                  <p className="flex items-center gap-3 opacity-80"><div className="w-8 h-8 rounded-lg bg-primary-light/10 flex items-center justify-center text-primary-dark"><User size={16} /></div> {dog.owner?.name}</p>
                  <p className="flex items-center gap-3 opacity-80"><div className="w-8 h-8 rounded-lg bg-secondary-light/10 flex items-center justify-center text-secondary-dark"><Phone size={16} /></div> {dog.contact_phone || dog.owner?.phone || 'N/A'}</p>
                </div>
                
                <div className="mt-auto pt-4 flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <MapPin size={10} /> {dog.district}{dog.city ? ` • ${dog.city}` : ''}
                    </div>
                    <button
                    onClick={() => handleAdoptionRequest(dog)}
                    disabled={!canRequestAdoption(dog) || requestingDogId === dog.id}
                    className="w-full py-4.5 rounded-2xl bg-[#FAF9F6] border-2 border-slate-100 text-[#3A506B] font-black uppercase tracking-[0.2em] text-[11px] group-hover:bg-[#3A506B] group-hover:text-white group-hover:border-[#3A506B] group-hover:shadow-2xl transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                    >
                    {dog.owner?.id === user?.id ? 'Your Registry' : requestingDogId === dog.id ? 'Syncing...' : 'Request Adoption'}
                    </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <AnimatePresence>
        {requestModalDog && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#2B2D42]/70 backdrop-blur-xl">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 40 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 40 }}
                    className="w-full max-w-xl bg-white p-12 rounded-[3.5rem] shadow-4xl border-4 border-white overflow-hidden relative"
                >
                    <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12"><Heart size={200} /></div>
                    
                    <h3 className="text-4xl font-black text-primary-dark tracking-tighter">Adoption Request</h3>
                    <p className="text-lg text-text-muted mt-4 font-medium italic">
                    Initiating protocol to adopt <span className="font-black text-text-main not-italic">"{requestModalDog.name}"</span>
                    </p>

                    <form onSubmit={submitAdoptionRequest} className="mt-10 flex flex-col gap-6 relative z-10">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">Personal Statement</label>
                        <textarea
                        value={requestMessage}
                        onChange={(e) => setRequestMessage(e.target.value)}
                        className="w-full min-h-32 bg-[#FAF9F6] border-2 border-slate-50 rounded-3xl py-5 px-6 outline-none focus:border-primary-light focus:bg-white focus:ring-8 focus:ring-primary-light/5 transition-all shadow-inner-soft font-bold text-sm"
                        placeholder="Detail your environment and readiness..."
                        />
                    </div>

                    {requestError && (
                        <p className="text-xs text-red-600 font-bold bg-red-50 border border-red-100 rounded-xl px-4 py-3">{requestError}</p>
                    )}

                    <div className="flex items-center justify-end gap-5 pt-4">
                        <button
                        type="button"
                        onClick={() => {
                            setRequestModalDog(null);
                            setRequestMessage('');
                            setRequestError('');
                        }}
                        className="px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest text-text-muted hover:bg-slate-50 transition-colors"
                        >
                        Abort
                        </button>
                        <button
                        type="submit"
                        disabled={requestingDogId === requestModalDog.id}
                        className="px-10 py-4.5 rounded-2xl bg-primary-dark text-white font-black uppercase text-[10px] tracking-widest hover:shadow-2xl hover:-translate-y-1 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                        {requestingDogId === requestModalDog.id ? 'Syncing...' : 'Transmit Request'}
                        </button>
                    </div>
                    </form>
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MapPin = ({ size, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
);

export default SellingDogs;
