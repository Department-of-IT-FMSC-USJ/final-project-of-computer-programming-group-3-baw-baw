import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaArrowRightLong,
  FaFacebookF,
  FaHeart,
  FaInstagram,
  FaPaw,
} from 'react-icons/fa6';
import { SiTiktok } from 'react-icons/si';

const floatingTransition = {
  duration: 6,
  repeat: Infinity,
  repeatType: 'mirror',
  ease: 'easeInOut',
};

const socials = [
  { name: 'Facebook', icon: <FaFacebookF />, href: 'https://www.facebook.com/share/17L7fGkdzz/', hover: 'hover:text-[#1877F2]' },
  { name: 'TikTok', icon: <SiTiktok />, href: 'https://www.tiktok.com/@baw.baw131?_r=1&_t=ZS-94tPrdEujgX', hover: 'hover:text-black' },
  { name: 'Instagram', icon: <FaInstagram />, href: '#', hover: 'hover:text-[#E4405F]' },
];

const Splash = () => {
  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-8 bg-background">
      <motion.div
        className="pointer-events-none absolute -top-20 -left-16 h-64 w-64 rounded-full bg-primary-light/20 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={floatingTransition}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-24 -right-12 h-72 w-72 rounded-full bg-secondary-light/30 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
        transition={{ ...floatingTransition, duration: 7 }}
      />

      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 flex items-center gap-3"
      >
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-dark text-white shadow-soft">
          <FaPaw className="text-lg" />
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-primary-dark select-none">Baw Baw</h1>
      </motion.div>

      <main className="relative z-10 mx-auto mt-10 grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.section
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col gap-7"
        >
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/60 bg-white/80 px-4 py-2 text-sm font-medium text-primary-dark shadow-soft">
            <FaHeart className="text-[#E05252]" />
            Rescue. Rehome. Reunite.
          </span>

          <div className="space-y-4">
            <h2 className="text-4xl font-bold leading-tight text-text-main md:text-6xl">
              Every Paw
              <span className="block text-primary-dark">Deserves a Home</span>
            </h2>
            <p className="max-w-xl text-lg leading-relaxed text-text-muted">
              Connect with rescuers, report missing companions, and help loving dogs find their forever families.
              Start your journey with one click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link to="/gateway">
              <motion.span
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-3 rounded-2xl bg-primary-dark px-6 py-3.5 text-base font-semibold text-white shadow-float"
              >
                Enter Community
                <FaArrowRightLong />
              </motion.span>
            </Link>

            <div className="rounded-2xl border border-white/60 bg-white/75 px-4 py-3 text-sm text-text-muted shadow-soft">
              Built for local adoption and lost-and-found support
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {socials.map((social, index) => (
              <motion.a
                key={social.name}
                href={social.href}
                aria-label={social.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 + index * 0.08 }}
                whileHover={{ y: -5 }}
                className={`grid h-12 w-12 place-items-center rounded-full bg-white text-text-muted shadow-soft transition-colors ${social.hover}`}
              >
                {social.icon}
              </motion.a>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="relative mx-auto w-full max-w-[460px]"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ ...floatingTransition, duration: 5.5 }}
            className="relative rounded-[2rem] border border-white/60 bg-white/80 p-5 shadow-float backdrop-blur-md"
          >
            <div className="relative overflow-hidden rounded-[1.6rem] border border-white/50 bg-slate-100">
              <img
                src="/assets/dog_splash.png"
                alt="A friendly rescue dog"
                className="h-[420px] w-full object-cover object-center"
              />
            </div>

            <div className="pt-4 flex justify-center">
              <Link to="/gateway">
                <motion.span
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E05252] px-5 py-2.5 text-sm font-semibold text-white shadow-soft"
                >
                  Lend a Paw and Help Today
                  <FaArrowRightLong />
                </motion.span>
              </Link>
            </div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ ...floatingTransition, duration: 4.2 }}
              className="absolute -right-5 top-8 rounded-2xl bg-white px-4 py-3 shadow-soft"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Adoptions</p>
              <p className="text-xl font-bold text-primary-dark">Growing Daily</p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ ...floatingTransition, duration: 4.8 }}
              className="absolute -left-5 bottom-20 rounded-2xl bg-primary-dark px-4 py-3 text-white shadow-float"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Community</p>
              <p className="flex items-center gap-2 text-base font-semibold">
                <FaPaw /> Rescue First
              </p>
            </motion.div>
          </motion.div>
        </motion.section>
      </main>
    </div>
  );
};

export default Splash;
