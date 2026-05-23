import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Menu, X, Wand2 } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const goHome = () => {
    setOpen(false);
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
  };

  const goCreate = () => {
    setOpen(false);
    window.setTimeout(() => window.dispatchEvent(new Event('magic-meme:create')), 0);
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo} onClick={goHome}>
          <div className={styles.logoIcon}>
            <Wand2 size={18} />
          </div>
          <span className={styles.logoText}>Magic Meme</span>
        </Link>

        <nav className={styles.nav}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
          >
            Create
          </NavLink>
          <NavLink
            to="/gallery"
            className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
          >
            Gallery
          </NavLink>
        </nav>

        <div className={styles.cta}>
          <Link to="/#create" className={styles.ctaBtn} onClick={goCreate}>
            <Sparkles size={15} />
            Make Meme
          </Link>
        </div>

        <button
          className={styles.hamburger}
          onClick={() => setOpen(o => !o)}
          aria-label="Menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) => `${styles.mobileLink} ${isActive ? styles.active : ''}`}
              onClick={() => setOpen(false)}
            >
              ✏️ Create
            </NavLink>
            <NavLink
              to="/gallery"
              className={({ isActive }) => `${styles.mobileLink} ${isActive ? styles.active : ''}`}
              onClick={() => setOpen(false)}
            >
              🖼️ Gallery
            </NavLink>
            <Link to="/#create" className={styles.mobileCtaBtn} onClick={goCreate}>
              <Sparkles size={15} />
              Make Meme
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
