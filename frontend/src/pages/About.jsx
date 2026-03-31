import { Heart, ShieldCheck, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const About = () => {
  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const slideInLeft = {
    hidden: { opacity: 0, x: -60 },
    show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const slideInRight = {
    hidden: { opacity: 0, x: 60 },
    show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  return (
    <div className="flex flex-col gap-24 py-12 relative z-10 w-full overflow-hidden">
      
      {/* Header Section */}
      <motion.section 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="text-center max-w-3xl mx-auto space-y-8"
      >
        <h1 className="text-5xl md:text-6xl font-black text-primary-dark tracking-tighter leading-none">
          Our <span className="text-secondary-dark italic">Mission</span>
        </h1>
        <p className="text-xl md:text-2xl text-text-muted leading-relaxed font-light">
          Baw Baw is dedicated to creating a compassionate world for stray dogs. We believe every tail deserves to wag in a safe and loving home.
        </p>
      </motion.section>

      {/* Alternating Grid with Scroll Reveals */}
      <section className="flex flex-col gap-20 max-w-6xl mx-auto">
        
        {/* Block 1 */}
        <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div 
               variants={slideInLeft}
               initial="hidden"
               whileInView="show"
               viewport={{ once: true, margin: "-100px" }}
               className="order-2 md:order-1 space-y-8 glass-panel p-10 rounded-[3rem] shadow-3xl border border-white"
            >
              <h2 className="text-4xl font-black text-text-main tracking-tight">Rescue & <span className="text-primary">Rehabilitate</span></h2>
              <p className="text-text-muted text-lg md:text-xl leading-relaxed font-medium">
                Every day, countless stray dogs face the harsh realities of the streets. Our platform connects dedicated rescuers with individuals ready to provide temporary shelter, medical aid, and unconditional love.
              </p>
              <motion.ul variants={staggerContainer} initial="hidden" animate="show" className="space-y-5 pt-4">
                 <motion.li variants={fadeInUp} className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl shadow-sm border border-white/40">
                    <div className="p-3 bg-secondary-light/20 rounded-xl text-secondary-dark"><Heart size={24} /></div>
                    <span className="font-black text-sm uppercase tracking-widest opacity-80">Compassionate Care</span>
                 </motion.li>
                 <motion.li variants={fadeInUp} className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl shadow-sm border border-white/40">
                    <div className="p-3 bg-primary-light/20 rounded-xl text-primary-dark"><Activity size={24} /></div>
                    <span className="font-black text-sm uppercase tracking-widest opacity-80">Medical Response</span>
                 </motion.li>
              </motion.ul>
            </motion.div>
            
            <motion.div 
              variants={slideInRight}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="order-1 md:order-2 flex justify-center"
            >
              <div className="relative group p-4">
                 <div className="absolute inset-0 bg-primary-light/10 rounded-[4rem] blur-3xl transform rotate-12 group-hover:scale-110 transition-transform duration-700" />
                 <img 
                   src="/assets/dog_splash.png" 
                   alt="Rescue dog" 
                   className="relative w-full max-w-md h-[450px] object-cover rounded-[3.5rem] shadow-4xl border-[10px] border-white z-10 hover:scale-[1.02] transition-transform duration-500"
                 />
              </div>
            </motion.div>
        </div>

        {/* Block 2 */}
        <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div 
              variants={slideInLeft}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="flex justify-center"
            >
              <div className="relative group p-4">
                 <div className="absolute inset-0 bg-secondary-light/10 rounded-[4rem] blur-3xl transform -rotate-12 group-hover:scale-110 transition-transform duration-700" />
                 <img 
                   src="/assets/about_dogs.png" 
                   alt="Happy dogs" 
                   className="relative w-full max-w-md h-[450px] object-cover rounded-[3.5rem] shadow-4xl border-[10px] border-white z-10 hover:scale-[1.02] transition-transform duration-500"
                 />
              </div>
            </motion.div>

            <motion.div 
               variants={slideInRight}
               initial="hidden"
               whileInView="show"
               viewport={{ once: true, margin: "-100px" }}
               className="space-y-8 glass-panel p-10 rounded-[3rem] shadow-3xl border border-white"
            >
              <h2 className="text-4xl font-black text-text-main tracking-tight">Community <span className="text-secondary-dark">Pulse</span></h2>
              <p className="text-text-muted text-lg md:text-xl leading-relaxed font-medium">
                By building a localized, responsive network of dog lovers, authorities, and shelters, Baw Baw ensures that no stray is left behind. Our "Lost & Found" network relies on the power of community vigilance.
              </p>
              <motion.ul variants={staggerContainer} initial="hidden" animate="show" className="space-y-5 pt-4">
                 <motion.li variants={fadeInUp} className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl shadow-sm border border-white/40">
                    <div className="p-3 bg-secondary-light/20 rounded-xl text-secondary-dark"><ShieldCheck size={24} /></div>
                    <span className="font-black text-sm uppercase tracking-widest opacity-80">Verified Adoptions</span>
                 </motion.li>
                 <motion.li variants={fadeInUp} className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl shadow-sm border border-white/40">
                    <div className="p-3 bg-primary-light/20 rounded-xl text-primary-dark"><Heart size={24} /></div>
                    <span className="font-black text-sm uppercase tracking-widest opacity-80">Safe-Zone Shield</span>
                 </motion.li>
              </motion.ul>
            </motion.div>
        </div>
      </section>

    </div>
  );
};

export default About;
