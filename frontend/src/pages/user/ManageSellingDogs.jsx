import { useEffect, useState, useRef } from 'react';
import { Plus, Edit2, Trash2, X, Check, UploadCloud, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { api, toPublicImageUrl } from '../../lib/api';

const initialFormData = {
  name: '',
  breed: '',
  phone: '',
  district: '',
  city: '',
  description: '',
};

const ManageSellingDogs = () => {
  const [dogs, setDogs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDog, setEditingDog] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadDogs = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.myDogs();
      setDogs(response || []);
    } catch (err) {
      setError(err.message || 'Failed to load your listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDogs();
  }, []);

  const handleOpenModal = (dog = null) => {
    if (dog) {
      setEditingDog(dog);
      setFormData({
        name: dog.name || '',
        breed: dog.breed || '',
        phone: dog.contact_phone || '',
        district: dog.district || '',
        city: dog.city || '',
        description: dog.description || '',
      });
    } else {
      setEditingDog(null);
      setFormData(initialFormData);
    }

    setSelectedFiles([]);
    setError('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDog(null);
    setSelectedFiles([]);
    setSubmitting(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      name: formData.name,
      breed: formData.breed,
      contact_phone: formData.phone || null,
      district: formData.district,
      city: formData.city || null,
      description: formData.description || null,
    };

    try {
      if (editingDog) {
        await api.updateDog(editingDog.id, payload);
        if (selectedFiles.length > 0) {
          await api.uploadDogImages(editingDog.id, selectedFiles);
        }
      } else {
        const created = await api.createDog(payload);
        if (selectedFiles.length > 0) {
          await api.uploadDogImages(created.id, selectedFiles);
        }
      }

      await loadDogs();
      handleCloseModal();
    } catch (err) {
      setError(err.message || 'Failed to save listing');
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.deleteDog(id);
      await loadDogs();
    } catch (err) {
      setError(err.message || 'Failed to delete listing');
    }
  };

  // Drag and Drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in relative z-10 h-full max-w-7xl mx-auto w-full">
      
      {/* Header View */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/40 p-6 rounded-3xl shadow-sm border border-white">
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-primary-dark tracking-tighter">My Listings</h1>
          <p className="text-text-muted font-medium">Manage your adoption listings seamlessly.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleOpenModal()}
          className="px-8 py-3.5 bg-gradient-to-tr from-secondary-dark to-secondary text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-float flex items-center gap-2"
        >
          <Plus size={18} /> Publish New Listing
        </motion.button>
      </div>

      {loading && <p className="text-text-muted text-center font-bold tracking-widest text-xs uppercase animate-pulse">Syncing Registry...</p>}
      {error && <p className="text-red-600 bg-red-50 p-4 rounded-xl border border-red-100 text-center font-medium">{error}</p>}

      {/* Grid View of Dogs */}
      {!loading && dogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-20 text-center glass-panel rounded-[3rem] border border-white shadow-soft">
          <img src="/assets/paw.svg" className="w-20 h-20 opacity-10 mb-6 grayscale" alt="No dogs" />
          <p className="text-text-muted text-xl font-bold tracking-tight">You don't have any active listings.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {dogs.map((dog) => {
            const primaryImage = dog.images?.find((img) => img.is_primary) || dog.images?.[0];
            return (
              <motion.div 
                key={dog.id} 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                whileHover={{ y: -5 }}
                className="relative glass-card flex items-center p-4 gap-5 pr-12 group overflow-hidden border-2 border-white shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <span className={`absolute top-0 right-0 px-4 py-1.5 rounded-bl-2xl text-[10px] uppercase tracking-widest font-black shadow-sm ${dog.is_available ? 'bg-[#E5A910] text-white' : 'bg-slate-200 text-slate-500'}`}>
                  {dog.is_available ? 'Available' : 'Adopted'}
                </span>
                
                <img src={toPublicImageUrl(primaryImage?.image_url)} alt={dog.name} className="w-28 h-28 rounded-2xl object-cover shadow-inner-soft bg-slate-100 flex-shrink-0" />
                
                <div className="flex flex-col overflow-hidden">
                  <h3 className="text-xl font-black text-primary-dark truncate">{dog.name}</h3>
                  <span className="text-xs font-bold uppercase tracking-widest text-secondary-dark/80 mt-1 truncate">{dog.breed}</span>
                  <span className="text-xs font-medium text-text-muted mt-2 truncate">{dog.contact_phone || 'N/A'}</span>
                  <span className="text-[11px] font-bold text-text-muted opacity-60 truncate">{dog.district}{dog.city ? `, ${dog.city}` : ''}</span>
                </div>

                <div className="absolute right-4 bottom-4 flex gap-2 translate-y-10 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <button onClick={() => handleOpenModal(dog)} className="p-2.5 bg-primary-dark text-white rounded-xl shadow-lg hover:bg-secondary-dark transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(dog.id)} className="p-2.5 bg-red-50 text-red-500 rounded-xl shadow-lg hover:bg-red-500 hover:text-white transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Single View Compact Modal & Drag/Drop */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2D42]/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-4xl bg-white/90 backdrop-blur-3xl p-8 rounded-[3rem] shadow-4xl border border-white flex flex-col md:flex-row gap-8 max-h-[90vh] overflow-hidden"
            >
              <button onClick={handleCloseModal} className="absolute top-6 right-6 p-2 bg-slate-100 text-slate-400 hover:text-primary-dark rounded-full transition-colors z-20">
                <X size={20} />
              </button>

              <div className="w-full md:w-2/5 flex flex-col h-full space-y-4">
                  <div>
                    <h2 className="text-3xl font-black text-primary-dark tracking-tighter">
                      {editingDog ? 'Edit Listing' : 'Publish Dog'}
                    </h2>
                    <p className="text-xs font-bold tracking-widest uppercase text-text-muted mt-2 opacity-50">Upload Media</p>
                  </div>
                  
                  {/* Drag and Drop Zone */}
                  <div 
                      className={`flex-1 min-h-[250px] w-full border-4 border-dashed rounded-[2.5rem] flex flex-col items-center justify-center p-6 text-center transition-all duration-300 relative overflow-hidden group hover:border-[#E5A910] ${dragActive ? "border-[#E5A910] bg-[#FAF9F6]" : "border-slate-200 bg-slate-50/50"}`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                  >
                        <input 
                            ref={inputRef} 
                            type="file" 
                            accept="image/*" 
                            multiple 
                            onChange={handleChange} 
                            className="hidden" 
                        />
                        
                        {selectedFiles.length > 0 ? (
                            <div className="absolute inset-0 p-4 flex flex-wrap gap-2 justify-center items-center overflow-auto bg-white/80 backdrop-blur-sm z-10">
                                {selectedFiles.map((file, i) => (
                                    <div key={i} className="relative w-20 h-20 rounded-2xl overflow-hidden shadow-md">
                                        <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" alt="Preview" />
                                    </div>
                                ))}
                                <button onClick={() => inputRef.current?.click()} className="w-20 h-20 rounded-2xl border-2 border-dashed border-primary flex items-center justify-center text-primary hover:bg-primary-light/10 transition-colors">
                                    <Plus size={24} />
                                </button>
                            </div>
                        ) : (
                            <div className="z-10 flex flex-col items-center pointer-events-none">
                                <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}>
                                    <ImageIcon size={64} className="text-slate-300 mb-6 drop-shadow-md group-hover:text-primary transition-colors" />
                                </motion.div>
                                <p className="text-lg font-black text-[#2B2D42]">Drag & Drop Images</p>
                                <p className="text-xs font-bold tracking-widest uppercase text-slate-400 mt-2">or click to browse</p>
                            </div>
                        )}
                        
                        {/* Invisible overlay to catch clicks for the input */}
                        {selectedFiles.length === 0 && <button type="button" onClick={() => inputRef.current?.click()} className="absolute inset-0 w-full h-full cursor-pointer opacity-0 z-20" />}
                  </div>
              </div>

              {/* Form Compact Grid View */}
              <form onSubmit={handleSubmit} className="w-full md:w-3/5 flex flex-col h-full gap-4 pt-10 overflow-y-auto pr-4 custom-scrollbar">
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#2B2D42]/60 ml-2">Dog Name *</label>
                        <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-[#FAF9F6] border-2 border-white rounded-2xl py-3.5 px-5 outline-none focus:border-[#E5A910] focus:ring-4 focus:ring-[#E5A910]/20 transition-all font-bold text-sm shadow-inner-soft placeholder:font-normal placeholder:opacity-50" placeholder="e.g. Max" required />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#2B2D42]/60 ml-2">Breed / Type *</label>
                        <input type="text" value={formData.breed} onChange={(e) => setFormData({ ...formData, breed: e.target.value })} className="w-full bg-[#FAF9F6] border-2 border-white rounded-2xl py-3.5 px-5 outline-none focus:border-[#E5A910] focus:ring-4 focus:ring-[#E5A910]/20 transition-all font-bold text-sm shadow-inner-soft placeholder:font-normal placeholder:opacity-50" placeholder="e.g. Golden Retriever" required />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#2B2D42]/60 ml-2">District *</label>
                        <input type="text" value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} className="w-full bg-[#FAF9F6] border-2 border-white rounded-2xl py-3.5 px-5 outline-none focus:border-[#E5A910] focus:ring-4 focus:ring-[#E5A910]/20 transition-all font-bold text-sm shadow-inner-soft placeholder:font-normal placeholder:opacity-50" placeholder="e.g. Colombo" required />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#2B2D42]/60 ml-2">City</label>
                        <input type="text" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full bg-[#FAF9F6] border-2 border-white rounded-2xl py-3.5 px-5 outline-none focus:border-[#E5A910] focus:ring-4 focus:ring-[#E5A910]/20 transition-all font-bold text-sm shadow-inner-soft placeholder:font-normal placeholder:opacity-50" placeholder="e.g. Nugegoda" />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#2B2D42]/60 ml-2">Contact Phone</label>
                    <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full bg-[#FAF9F6] border-2 border-white rounded-2xl py-3.5 px-5 outline-none focus:border-[#E5A910] focus:ring-4 focus:ring-[#E5A910]/20 transition-all font-bold text-sm shadow-inner-soft placeholder:font-normal placeholder:opacity-50" placeholder="+94 77 XXXXXXX" />
                </div>

                <div className="space-y-1 flex-1 min-h-[120px]">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#2B2D42]/60 ml-2">Description</label>
                    <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full h-[calc(100%-24px)] resize-none bg-[#FAF9F6] border-2 border-white rounded-2xl py-3.5 px-5 outline-none focus:border-[#E5A910] focus:ring-4 focus:ring-[#E5A910]/20 transition-all font-bold text-sm shadow-inner-soft placeholder:font-normal placeholder:opacity-50" placeholder="Tell us more about the dog's personality and health..." />
                </div>

                <motion.button 
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" 
                    disabled={submitting} 
                    className="w-full mt-2 py-4 bg-primary-dark text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-float transition-all disabled:opacity-60 flex justify-center items-center gap-2"
                >
                    {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Check size={16} />}
                    {submitting ? 'Saving to Database...' : editingDog ? 'Confirm Alterations' : 'Publish Listing'}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageSellingDogs;
