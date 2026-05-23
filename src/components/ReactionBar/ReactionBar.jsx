import { useState } from 'react';
import { motion } from 'framer-motion';
import styles from './ReactionBar.module.css';
import { reactToMeme } from '../../utils/api';

const EMOJIS = ['😂', '🔥', '💀', '🤯', '❤️'];

export default function ReactionBar({ memeId, initialReactions = {}, size = 'md' }) {
  const defaultCounts = Object.fromEntries(EMOJIS.map(e => [e, initialReactions[e] || 0]));
  const [counts, setCounts] = useState(defaultCounts);
  const [reacted, setReacted] = useState(new Set());
  const [pending, setPending] = useState(new Set());

  async function handleReact(emoji) {
    if (reacted.has(emoji) || pending.has(emoji)) return;

    // Optimistic update — show instantly, reconcile with backend response
    setCounts(prev => ({ ...prev, [emoji]: (prev[emoji] || 0) + 1 }));
    setReacted(prev => new Set([...prev, emoji]));
    setPending(prev => new Set([...prev, emoji]));

    try {
      const updated = await reactToMeme(memeId, emoji);
      // Sync with authoritative server counts
      if (updated?.reactions) setCounts(updated.reactions);
    } catch {
      // Keep the optimistic count on error rather than reverting — better UX
    } finally {
      setPending(prev => { const s = new Set(prev); s.delete(emoji); return s; });
    }
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className={styles.bar}>
      <div className={styles.emojis}>
        {EMOJIS.map((emoji) => (
          <motion.button
            key={emoji}
            className={`${styles.reactionBtn} ${size === 'sm' ? styles.sm : ''} ${reacted.has(emoji) ? styles.reacted : ''}`}
            onClick={() => handleReact(emoji)}
            whileTap={{ scale: 0.85 }}
            whileHover={{ scale: 1.12 }}
            disabled={pending.has(emoji)}
          >
            <span className={styles.emoji}>{emoji}</span>
            {counts[emoji] > 0 && (
              <span className={styles.count}>{counts[emoji]}</span>
            )}
          </motion.button>
        ))}
      </div>
      {total > 0 && (
        <span className={styles.totalReactions}>{total.toLocaleString()} reactions</span>
      )}
    </div>
  );
}
