import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import ReactionBar from '../ReactionBar/ReactionBar';
import styles from './GalleryCard.module.css';

function timeAgo(ms) {
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function GalleryCard({ meme }) {
  const reactions = meme.reactions || {};
  // Backend memes export the full rendered canvas (image + text) as a data URL.
  // For those, text is already baked in — overlays would double the text.
  const isRenderedMeme = meme.imageUrl?.startsWith('data:');

  return (
    <motion.div
      className={styles.card}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/m/${meme.id}`} className={styles.imageLink}>
        <div className={styles.imageWrap}>
          {meme.imageUrl ? (
            <img
              src={meme.imageUrl}
              alt={meme.topText}
              className={styles.image}
              loading="lazy"
            />
          ) : (
            <div
              className={styles.imagePlaceholder}
              style={{ background: meme.toneColor ? `${meme.toneColor}22` : 'var(--color-surface-2)' }}
            >
              <span className={styles.placeholderEmoji}>🖼️</span>
            </div>
          )}

          {/* Only show text overlays for mock/picsum images — backend memes already have text rendered in */}
          {!isRenderedMeme && meme.topText && (
            <p className={`${styles.memeText} ${styles.top}`}>{meme.topText}</p>
          )}
          {!isRenderedMeme && meme.bottomText && (
            <p className={`${styles.memeText} ${styles.bottom}`}>{meme.bottomText}</p>
          )}

          <div className={styles.overlay}>
            <ExternalLink size={18} />
            <span>View meme</span>
          </div>
        </div>
      </Link>

      <div className={styles.footer}>
        <div className={styles.meta}>
          {meme.tone && (
            <span
              className={styles.toneBadge}
              style={{
                background: meme.toneColor ? `${meme.toneColor}18` : 'var(--color-surface-2)',
                color: meme.toneColor || 'var(--color-text-2)',
              }}
            >
              {meme.tone}
            </span>
          )}
          <span className={styles.time}>{timeAgo(meme.createdAt)}</span>
        </div>
        <ReactionBar memeId={meme.id} initialReactions={reactions} size="sm" />
      </div>
    </motion.div>
  );
}
