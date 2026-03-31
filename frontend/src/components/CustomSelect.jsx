import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const CustomSelect = ({ value, onChange, options, placeholder, icon: Icon, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] py-4 pl-14 pr-12 outline-none focus:border-[#E5A910] focus:ring-4 focus:ring-[#E5A910]/10 transition-all shadow-soft font-bold text-sm tracking-tight text-primary-dark cursor-pointer text-left flex items-center justify-between group"
      >
        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-primary-dark opacity-40 group-hover:opacity-100 transition-opacity">
          {Icon && <Icon size={20} />}
        </div>
        
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        
        <div className="absolute right-5 top-1/2 -translate-y-1/2 text-text-muted transition-transform duration-300" style={{ transform: isOpen ? 'translateY(-50%) rotate(180deg)' : 'translateY(-50%) rotate(0deg)' }}>
          <ChevronDown size={18} />
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="absolute z-50 w-full mt-2 bg-white/90 backdrop-blur-3xl border border-white rounded-3xl shadow-4xl overflow-hidden p-2"
          >
            <div className="max-h-60 overflow-y-auto custom-scrollbar flex flex-col gap-1 pr-1">
              <button
                type="button"
                className={`w-full text-left px-5 py-3 rounded-2xl text-sm font-bold transition-all ${!value ? 'bg-[#FAF9F6] text-[#E5A910] shadow-inner-soft pointer-events-none' : 'text-text-muted hover:bg-slate-50 hover:text-primary-dark'}`}
                onClick={() => { onChange(''); setIsOpen(false); }}
              >
                {placeholder}
              </button>
              {options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`w-full flex items-center gap-2 text-left px-5 py-3 rounded-2xl text-sm font-bold transition-all ${value === opt.value ? 'bg-[#FAF9F6] text-[#E5A910] shadow-inner-soft pointer-events-none' : 'text-text-muted hover:bg-slate-50 hover:text-primary-dark'}`}
                  onClick={() => { onChange(opt.value); setIsOpen(false); }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomSelect;
