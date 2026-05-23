import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Sparkles, Zap, Smartphone, Link2, Clock, Palette } from 'lucide-react';
import styles from './FeatureHighlights.module.css';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI Captions',
    desc: 'Context-aware captions that actually get the joke — not generic filler text.',
    color: '#f5576c',
    bg: 'rgba(245, 87, 108, 0.08)',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    desc: '6 meme ideas generated in under 10 seconds. No waiting, no loading spinners.',
    color: '#f7c948',
    bg: 'rgba(247, 201, 72, 0.1)',
  },
  {
    icon: Palette,
    title: 'Multiple Vibes',
    desc: 'Savage, wholesome, desi roast, gen-z chaos — AI matches the tone to your photo.',
    color: '#a18cd1',
    bg: 'rgba(161, 140, 209, 0.1)',
  },
  {
    icon: Smartphone,
    title: 'Mobile Ready',
    desc: 'Take a photo with your camera, edit in-browser, and share — all from your phone.',
    color: '#4facfe',
    bg: 'rgba(79, 172, 254, 0.1)',
  },
  {
    icon: Link2,
    title: 'Instant Share Link',
    desc: 'Every meme gets a unique URL you can paste anywhere — WhatsApp, Twitter, Discord.',
    color: '#43e97b',
    bg: 'rgba(67, 233, 123, 0.1)',
  },
  {
    icon: Clock,
    title: 'Live Reactions',
    desc: 'Real emoji reactions from the community update live — watch your meme go viral.',
    color: '#fda085',
    bg: 'rgba(253, 160, 133, 0.1)',
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const cardAnim = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.38, ease: 'easeOut' } },
};

export default function FeatureHighlights() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section ref={ref} className={styles.section}>
      <div className={styles.inner}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <span className={styles.tag}>Why Magic Meme</span>
          <h2 className={styles.title}>Everything you need to go viral</h2>
        </motion.div>

        <motion.div
          className={styles.grid}
          variants={container}
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
        >
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <motion.div key={f.title} className={styles.card} variants={cardAnim} whileHover={{ y: -4 }}>
                <div className={styles.iconBox} style={{ background: f.bg }}>
                  <Icon size={20} style={{ color: f.color }} />
                </div>
                <h3 className={styles.cardTitle}>{f.title}</h3>
                <p className={styles.cardDesc}>{f.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
