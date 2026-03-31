import { Heart, Gift, Coffee, Home as HomeIcon, Zap, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const Donate = () => {
  const tiers = [
    {
      id: 'meal',
      title: 'Provide a Meal',
      price: '$5',
      desc: 'Feeds a stray dog for a full day with nutritious meals.',
      icon: <Coffee size={32} />,
      color: 'from-[#6B7A8F] to-[#3A506B]'
    },
    {
      id: 'medical',
      title: 'Medical Aid',
      price: '$25',
      desc: 'Covers essential vaccinations and flea/tick treatments.',
      icon: <Zap size={32} />,
      color: 'from-[#E5A910] to-[#F5CB5C]'
    },
    {
      id: 'shelter',
      title: 'Weekly Shelter',
      price: '$100',
      desc: 'Provides a warm bed and safe space for an entire week.',
      icon: <HomeIcon size={32} />,
      color: 'from-[#3A506B] to-[#2B2D42]'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  return (
    <div className="flex flex-col gap-20 py-12 max-w-6xl mx-auto w-full">
      
      {/* Hero Header */}
      <motion.section 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-8 max-w-4xl mx-auto"
      >
        <div className="flex justify-center mb-10">
            <motion.div 
               animate={{ 
                 scale: [1, 1.2, 1],
                 rotate: [0, 5, -5, 0]
               }}
               transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
               className="w-24 h-24 bg-gradient-to-tr from-[#E05252] to-[#ff7b7b] rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-red-100"
            >
                <Heart size={48} fill="currentColor" />
            </motion.div>
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-primary-dark tracking-tighter leading-none">
          Fuel the <span className="text-secondary-dark italic text-6xl">Movement</span>
        </h1>
        <p className="text-xl md:text-2xl text-text-muted font-light leading-relaxed max-w-2xl mx-auto">
          Every contribution, no matter the size, directly impacts the lives of our furry friends. Choose a tier or enter a custom amount.
        </p>
      </motion.section>

      {/* Donation Tiers */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-3 gap-10"
      >
        {tiers.map((tier) => (
          <motion.div 
            key={tier.id}
            variants={cardVariants}
            whileHover={{ y: -15, scale: 1.02 }}
            className="glass-panel flex flex-col p-10 rounded-[3rem] border border-white shadow-soft relative overflow-hidden group cursor-pointer"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${tier.color} opacity-5 rounded-bl-[5rem] group-hover:scale-150 transition-transform duration-700`} />
            
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${tier.color} flex items-center justify-center text-white mb-8 shadow-xl`}>
                {tier.icon}
            </div>
            
            <h3 className="text-3xl font-black text-primary-dark tracking-tighter mb-2">{tier.title}</h3>
            <p className="text-4xl font-black text-[#2B2D42] mb-6">{tier.price}</p>
            <p className="text-text-muted font-medium leading-relaxed mb-10 flex-1">{tier.desc}</p>
            
            <button className={`w-full py-4 rounded-2xl bg-gradient-to-tr ${tier.color} text-white font-black uppercase text-[10px] tracking-widest shadow-xl hover:shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3`}>
                <Gift size={16} /> Donate Now
            </button>
          </motion.div>
        ))}
      </motion.section>

      {/* Transparency / Trust Section */}
      <motion.section 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        className="p-16 glass-panel rounded-[4rem] border-4 border-white shadow-inner-soft flex flex-col md:flex-row items-center gap-12 bg-[#FAF9F6]/50"
      >
        <div className="w-full md:w-1/3 flex justify-center">
            <div className="w-48 h-48 bg-white rounded-full flex items-center justify-center border-8 border-slate-50 shadow-float overflow-hidden group">
                <ShieldCheck size={100} className="text-primary group-hover:scale-125 transition-transform duration-1000" />
            </div>
        </div>
        <div className="w-full md:w-2/3 space-y-6">
            <h2 className="text-4xl font-black text-primary-dark tracking-tighter italic">100% Transparency</h2>
            <p className="text-xl text-text-muted font-medium leading-relaxed">
                We believe in accountability. Every dollar donated is logged in our public blockchain registry, allowing you to trace exactly which shelter or medical facility received your support.
            </p>
            <div className="flex gap-4 pt-2">
                <div className="px-5 py-2 bg-white rounded-full text-[10px] font-black uppercase tracking-widest text-[#3A506B] border border-slate-100 italic shadow-sm">Verified NGO</div>
                <div className="px-5 py-2 bg-white rounded-full text-[10px] font-black uppercase tracking-widest text-[#E5A910] border border-slate-100 italic shadow-sm">Secure Payment</div>
            </div>
        </div>
      </motion.section>

      {/* Custom Amount CTA */}
      <motion.div 
         initial={{ opacity: 0 }}
         whileInView={{ opacity: 1 }}
         className="text-center"
      >
         <p className="text-sm font-black text-gray-400 uppercase tracking-[0.4em] mb-4">Or enter a custom amount</p>
         <div className="flex justify-center items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-secondary-dark animate-ping" />
            <button className="text-2xl font-black text-primary-dark hover:text-secondary-dark transition-colors border-b-4 border-secondary-light/30 pb-1">Start Private Contribution</button>
         </div>
      </motion.div>

    </div>
  );
};

export default Donate;
