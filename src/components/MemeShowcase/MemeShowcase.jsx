import { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { row1Memes, row2Memes } from '../../data/showcaseMemes';
import { fetchGallery } from '../../utils/api';
import styles from './MemeShowcase.module.css';

function sumReactions(reactions) {
  return Object.values(reactions || {}).reduce((a, b) => a + b, 0);
}

function normalizeForShowcase(meme) {
  const isRendered = meme.imageUrl?.startsWith('data:');
  return {
    id: meme.id,
    imageUrl: meme.imageUrl || null,
    gradient: null,
    topText: isRendered ? null : meme.topText,
    bottomText: isRendered ? null : meme.bottomText,
    tone: meme.tone || 'custom',
    toneColor: meme.toneColor || '#888',
    totalReactions: sumReactions(meme.reactions),
    username: '@creator',
  };
}

function ShowcaseCard({ card }) {
  return (
    <div className={styles.card}>
      <div className={styles.cardMedia}>
        {card.imageUrl ? (
          <img src={card.imageUrl} alt="meme" className={styles.cardImg} />
        ) : (
          <>
            <div className={styles.cardBg} style={{ background: card.gradient }} />
            {card.topText && (
              <p className={`${styles.memeText} ${styles.memeTop}`}>{card.topText}</p>
            )}
            {card.bottomText && (
              <p className={`${styles.memeText} ${styles.memeBottom}`}>{card.bottomText}</p>
            )}
          </>
        )}
      </div>
      <div className={styles.cardFooter}>
        <span className={styles.username}>{card.username}</span>
        <span
          className={styles.tonePill}
          style={{ color: card.toneColor, background: card.toneColor + '1a' }}
        >
          {card.tone}
        </span>
        <span className={styles.reactions}>😂 {card.totalReactions}</span>
      </div>
    </div>
  );
}

function MarqueeRow({ memes, direction = 'left', duration = 28 }) {
  const cards = [...memes, ...memes];
  return (
    <div className={styles.rowWrap}>
      <div
        className={`${styles.track} ${direction === 'right' ? styles.trackRight : styles.trackLeft}`}
        style={{ animationDuration: `${duration}s` }}
      >
        {cards.map((card, i) => (
          <ShowcaseCard key={`${direction}-${i}-${card.id}`} card={card} />
        ))}
      </div>
    </div>
  );
}

export default function MemeShowcase() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  // Default to mock data; switch to live if backend returns ≥ 2 memes
  const [displayRows, setDisplayRows] = useState([row1Memes, row2Memes]);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    fetchGallery()
      .then((memes) => {
        if (!memes || memes.length < 2) return;
        const normalized = memes.map(normalizeForShowcase);
        const mid = Math.ceil(normalized.length / 2);
        setDisplayRows([normalized.slice(0, mid), normalized.slice(mid)]);
        setIsLive(true);
      })
      .catch(() => {
        // backend unreachable — keep mock data silently
      });
  }, []);

  return (
    <section ref={ref} className={styles.section}>
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <span className={`${styles.tag} ${isLive ? styles.tagLive : ''}`}>
          {isLive ? 'Live Feed' : 'Sample Memes'}
        </span>
        <h2 className={styles.title}>
          The internet is already{' '}
          <span className={styles.gradient}>cooking</span> 🔥
        </h2>
        <p className={styles.sub}>
          {isLive
            ? "Fresh memes made with Magic Meme. You're next."
            : 'See what\'s possible — upload a photo and AI does the rest.'}
        </p>
      </motion.div>

      <motion.div
        className={styles.rows}
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <MarqueeRow memes={displayRows[0]} direction="left" duration={30} />
        <MarqueeRow memes={displayRows[1]} direction="right" duration={36} />
      </motion.div>
    </section>
  );
}
