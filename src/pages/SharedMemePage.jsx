import { useState, useCallback, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Download, Link2, Images, Wand2 } from 'lucide-react';
import ReactionBar from '../components/ReactionBar/ReactionBar';
import Toast from '../components/Toast/Toast';
import { fetchMeme } from '../utils/api';
import styles from './SharedMemePage.module.css';

export default function SharedMemePage() {
  const { id } = useParams();
  const [meme, setMeme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    // GET /api/memes/:id — normalized by api.js
    fetchMeme(id)
      .then((data) => { if (!cancelled) setMeme(data); })
      .catch(() => { if (!cancelled) setNotFound(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const handleCopyLink = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Link copied! 🔗', 'success');
  }, [showToast]);

  const handleDownload = useCallback(() => {
    if (!meme?.imageUrl) {
      showToast('No image available for download.', 'error');
      return;
    }
    const link = document.createElement('a');
    link.href = meme.imageUrl;
    link.download = `magic-meme-${id}.png`;
    link.click();
    showToast('Downloading! 🎉', 'success');
  }, [meme, id, showToast]);

  // ── Loading ──
  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingCard}>
          <div className={styles.loadingImage} />
          <div className={styles.loadingBody}>
            <div className={styles.loadingLine} />
            <div className={styles.loadingLineShort} />
          </div>
        </div>
      </div>
    );
  }

  // ── Not found ──
  if (notFound || !meme) {
    return (
      <div className={styles.page}>
        <motion.div
          className={styles.notFound}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <span className={styles.notFoundEmoji}>🤔</span>
          <h2 className={styles.notFoundTitle}>Meme not found</h2>
          <p className={styles.notFoundSub}>
            This meme may have expired or doesn't exist.<br />
            The backend stores memes in memory — it may have restarted.
          </p>
          <div className={styles.notFoundActions}>
            <Link to="/" className={styles.ctaLink}>
              <Wand2 size={16} /> Create a Meme
            </Link>
            <Link to="/gallery" className={styles.ghostLink}>
              <Images size={16} /> Browse Gallery
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Backend memes have text already rendered into the imageDataUrl (html-to-image export).
  // Only show overlay for placeholder/mock images (non-data: URLs).
  const isRenderedMeme = meme.imageUrl?.startsWith('data:');

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>Meme of the moment</span>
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
        </div>

        <div className={styles.memeWrap}>
          {meme.imageUrl ? (
            <img src={meme.imageUrl} alt={meme.topText} className={styles.memeImage} />
          ) : (
            <div className={styles.memePlaceholder} />
          )}
          {/* Only show text overlays for non-rendered (placeholder) images */}
          {!isRenderedMeme && meme.topText && (
            <p className={`${styles.memeText} ${styles.top}`}>{meme.topText}</p>
          )}
          {!isRenderedMeme && meme.bottomText && (
            <p className={`${styles.memeText} ${styles.bottom}`}>{meme.bottomText}</p>
          )}
        </div>

        <div className={styles.reactions}>
          <ReactionBar memeId={meme.id} initialReactions={meme.reactions} />
        </div>

        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={handleCopyLink}>
            <Link2 size={16} />
            Copy Link
          </button>
          <button className={`${styles.actionBtn} ${styles.downloadBtn}`} onClick={handleDownload}>
            <Download size={16} />
            Download
          </button>
        </div>

        <div className={styles.divider} />

        <div className={styles.nav}>
          <Link to="/gallery" className={styles.navLink}>
            <Images size={15} />
            View Gallery
          </Link>
          <Link to="/" className={styles.navLinkPrimary}>
            <Wand2 size={15} />
            Create Your Own
          </Link>
        </div>

        <p className={styles.poweredBy}>Made with ✨ Magic Meme</p>
      </motion.div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
