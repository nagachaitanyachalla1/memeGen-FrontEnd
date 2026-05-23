import { Wand2 } from 'lucide-react';
import styles from './SiteFooter.module.css';

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <div className={styles.logoIcon}>
              <Wand2 size={18} />
            </div>
            <div>
              <span className={styles.logoText}>Magic Meme</span>
              <p className={styles.tagline}>AI-powered memes from your photos</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
