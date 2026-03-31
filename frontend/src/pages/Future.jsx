import { ArrowRight, Globe, TrendingUp, Users } from 'lucide-react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';

const Future = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"]
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const fadeInUp = {
    hidden: { opacity: 0, y: 50 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const featureVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-24 py-16 max-w-6xl mx-auto w-full relative">
      
      <motion.section 
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="text-center space-y-8 max-w-4xl mx-auto"
      >
        <h1 className="text-5xl md:text-7xl font-black text-primary-dark tracking-tighter leading-none">
          The Baw Baw <span className="text-secondary-dark italic">Vision</span>
        </h1>
        <p className="text-xl md:text-3xl text-text-muted font-light leading-relaxed opacity-80 italic">
          "Our journey doesn't stop at rescues. We envision a future where technology and compassion eradicate pet homelessness globally."
        </p>
      </motion.section>

      {/* Connection Layout */}
      <section className="flex flex-col gap-32 relative pt-10">
        {/* Animated Central Connection Line */}
        <motion.div 
          style={{ scaleY, originY: 0 }}
          className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1.5 bg-gradient-to-b from-primary-light/50 via-secondary-light/40 to-transparent -translate-x-1/2 -z-10 rounded-full" 
        />

        {/* Feature 1 */}
        <motion.div 
            variants={fadeInUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="flex flex-col md:flex-row items-center gap-16 group"
        >
          <div className="w-full md:w-1/2 flex justify-end relative">
            <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-full max-w-md h-96 rounded-[3.5rem] overflow-hidden shadow-4xl group-hover:shadow-[0_40px_80px_rgba(58,80,107,0.15)] transition-all duration-700 z-10 border-8 border-white"
            >
               <img src="/assets/about_dogs.png" alt="Happy dogs" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            </motion.div>
          </div>
          <div className="w-full md:w-1/2 space-y-6 md:pl-16">
            <motion.div 
               whileHover={{ rotate: 15 }}
               className="w-20 h-20 rounded-[2rem] bg-primary-light/10 flex items-center justify-center text-primary-dark mb-8 shadow-inner-soft border border-white/40"
            >
              <Globe size={36} />
            </motion.div>
            <h2 className="text-4xl font-black text-[#2B2D42] tracking-tighter">Global Registry <span className="text-primary opacity-60">Nexus</span></h2>
            <p className="text-xl text-text-muted leading-relaxed font-medium">
              We aim to build an interconnected database that unites shelters worldwide, ensuring that every found dog can be immediately traced back to its sanctuary or owner.
            </p>
          </div>
        </motion.div>

        {/* Feature 2 */}
        <motion.div 
            variants={fadeInUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="flex flex-col md:flex-row-reverse items-center gap-16 group"
        >
          <div className="w-full md:w-1/2 flex justify-start relative">
            <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-full max-w-md h-96 rounded-[3.5rem] overflow-hidden shadow-4xl group-hover:shadow-[0_40px_80px_rgba(229,169,16,0.15)] transition-all duration-700 z-10 border-8 border-white"
            >
               <img src="/assets/dog_splash.png" alt="Dog companion" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            </motion.div>
          </div>
          <div className="w-full md:w-1/2 space-y-6 md:pr-16 text-left md:text-right flex flex-col items-start md:items-end">
            <motion.div 
               whileHover={{ rotate: -15 }}
               className="w-20 h-20 rounded-[2rem] bg-secondary-light/10 flex items-center justify-center text-secondary-dark mb-8 shadow-inner-soft border border-white/40"
            >
              <TrendingUp size={36} />
            </motion.div>
            <h2 className="text-4xl font-black text-[#2B2D42] tracking-tighter">AI <span className="text-secondary-dark opacity-80">Harmony</span> Matching</h2>
            <p className="text-xl text-text-muted leading-relaxed font-medium">
              Implementing advanced behavior analysis and lifestyle matching to guarantee a 99% successful adoption rate, preventing the cycle of re-abandonment.
            </p>
          </div>
        </motion.div>

        {/* Feature 3 */}
         <motion.div 
            variants={fadeInUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="flex flex-col md:flex-row items-center gap-16 group"
        >
          <div className="w-full md:w-1/2 flex justify-end relative">
            <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-full max-w-md h-96 rounded-[3.5rem] overflow-hidden shadow-4xl group-hover:shadow-2xl transition-all duration-700 z-10 border-8 border-white bg-gradient-to-br from-[#3A506B] to-[#6B7A8F] flex items-center justify-center"
            >
                <Users size={140} className="text-white opacity-20 drop-shadow-2xl animate-pulse" />
            </motion.div>
          </div>
          <div className="w-full md:w-1/2 space-y-6 md:pl-16">
            <motion.div 
               animate={{ rotate: [0, 10, -10, 0] }}
               transition={{ repeat: Infinity, duration: 3 }}
               className="w-20 h-20 rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary mb-8 shadow-inner-soft border border-white/40"
            >
              <ArrowRight size={36} className="-rotate-45" />
            </motion.div>
            <h2 className="text-4xl font-black text-[#2B2D42] tracking-tighter">Legislative <span className="text-primary-dark opacity-60">Shield</span></h2>
            <p className="text-xl text-text-muted leading-relaxed font-medium">
              Baw Baw will expand beyond tech, creating a powerful advocacy group to support strict animal protection laws and nationwide spay/neuter programs that secure our future.
            </p>
          </div>
        </motion.div>

      </section>

      {/* Future CTA */}
      <motion.section 
         initial={{ opacity: 0, y: 50 }}
         whileInView={{ opacity: 1, y: 0 }}
         className="mt-12 text-center p-16 glass-panel rounded-[4rem] border-4 border-white shadow-soft"
      >
         <h2 className="text-4xl font-black text-primary-dark tracking-tighter mb-6">Want to be part of this future?</h2>
         <p className="text-lg text-text-muted font-bold uppercase tracking-[0.2em] opacity-40 mb-10">Join the movement today</p>
         <div className="flex flex-wrap justify-center gap-6">
            <motion.button whileHover={{ scale: 1.05 }} className="px-12 py-5 bg-primary-dark text-white rounded-3xl font-black uppercase text-[11px] tracking-widest shadow-xl">Contact Developers</motion.button>
            <motion.button whileHover={{ scale: 1.05 }} className="px-12 py-5 bg-white border-4 border-slate-50 text-primary-dark rounded-3xl font-black uppercase text-[11px] tracking-widest shadow-float">Download Blueprint</motion.button>
         </div>
      </motion.section>

    </div>
  );
};

export default Future;
