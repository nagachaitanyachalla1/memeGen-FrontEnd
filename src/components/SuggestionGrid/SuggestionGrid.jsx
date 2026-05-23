import { motion } from 'framer-motion';
import MemePreviewCard from '../MemePreviewCard/MemePreviewCard';
import Button from '../Button/Button';
import styles from './SuggestionGrid.module.css';

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const cardAnim = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: 'easeOut' } },
};

export default function SuggestionGrid({ suggestions, imageUrl, onSelect }) {
  return (
    <motion.div className={styles.grid} variants={container} initial="hidden" animate="show">
      {suggestions.map((s) => (
        <motion.div key={s.id} className={styles.card} variants={cardAnim} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <div className={styles.preview}>
            <MemePreviewCard
              imageUrl={imageUrl}
              topText={s.topText}
              bottomText={s.bottomText}
              fontSize={18}
            />
          </div>

          <div className={styles.meta}>
            <div className={styles.topRow}>
              <span className={styles.title}>{s.title}</span>
              <span className={styles.toneBadge} style={{ background: s.toneColor + '18', color: s.toneColor }}>
                {s.tone}
              </span>
            </div>
            <p className={styles.reason}>{s.reason}</p>

            <div className={styles.textPreview}>
              <span className={styles.textLine}>&ldquo;{s.topText}&rdquo;</span>
              <span className={styles.textLine}>&ldquo;{s.bottomText}&rdquo;</span>
            </div>

            <Button fullWidth onClick={() => onSelect(s)} size="md">
              ✏️ Edit this
            </Button>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
