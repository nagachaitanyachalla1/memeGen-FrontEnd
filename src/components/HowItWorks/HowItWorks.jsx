import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Upload, Sparkles, Share2 } from 'lucide-react';
import styles from './HowItWorks.module.css';

const STEPS = [
  {
    num: '01',
    icon: Upload,
    title: 'Upload or Snap',
    desc: 'Drop any photo from your gallery, paste from clipboard, or use your camera to take one on the spot.',
    color: '#4facfe',
    bg: 'linear-gradient(135deg, #e0f0ff 0%, #f0faff 100%)',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'AI Cooks 6 Memes',
    desc: 'Pick a vibe or let AI decide. In seconds, you get 6 funny, shareable meme ideas tailored to your photo.',
    color: '#f5576c',
    bg: 'linear-gradient(135deg, #ffe0e8 0%, #fff5f7 100%)',
  },
  {
    num: '03',
    icon: Share2,
    title: 'Share & Collect Reactions',
    desc: 'Edit the best one, publish to the gallery, and watch emoji reactions roll in from the crowd.',
    color: '#43e97b',
    bg: 'linear-gradient(135deg, #d8fbe8 0%, #f0fff8 100%)',
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const cardAnim = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

export default function HowItWorks() {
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
          <span className={styles.tag}>How it works</span>
          <h2 className={styles.title}>From photo to viral — in 3 steps</h2>
          <p className={styles.sub}>
            No design skills needed. No prompts to write. Just upload and let AI do the heavy lifting.
          </p>
        </motion.div>

        <motion.div
          className={styles.steps}
          variants={container}
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
        >
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div key={step.num} className={styles.step} variants={cardAnim}>
                <div className={styles.stepTop}>
                  <div className={styles.iconRing} style={{ background: step.bg }}>
                    <Icon size={24} style={{ color: step.color }} />
                  </div>
                  <span className={styles.stepNum}>{step.num}</span>
                </div>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.desc}</p>

                {/* Connector line between steps (hidden on last) */}
                {i < STEPS.length - 1 && <span className={styles.connector} />}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
