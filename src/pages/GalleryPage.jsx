import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, TrendingUp, Clock, RefreshCw, Wand2 } from "lucide-react";
import GalleryCard from "../components/GalleryCard/GalleryCard";
import { fetchGallery } from "../utils/api";
import styles from "./GalleryPage.module.css";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const cardAnim = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3 } },
};

function totalReactions(meme) {
  return Object.values(meme.reactions || {}).reduce((a, b) => a + b, 0);
}

export default function GalleryPage() {
  const [memes, setMemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("latest"); // trending | latest
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // GET /api/memes — returns array of saved memes, normalized by api.js
      const data = await fetchGallery();
      setMemes(data);
    } catch (err) {
      console.error("Gallery fetch error:", err);
      setError("Could not load memes. Will be soon right back!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let result = memes;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (m) =>
          m.topText?.toLowerCase().includes(q) ||
          m.bottomText?.toLowerCase().includes(q) ||
          m.tone?.toLowerCase().includes(q),
      );
    }

    if (tab === "trending") {
      result = [...result].sort(
        (a, b) => totalReactions(b) - totalReactions(a),
      );
    } else {
      result = [...result].sort((a, b) => b.createdAt - a.createdAt);
    }

    return result;
  }, [memes, tab, search]);

  return (
    <div className={styles.page}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.titleRow}>
            <div>
              <div className={styles.livePill}>
                <motion.span
                  className={styles.liveDot}
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.4, 1] }}
                  transition={{
                    repeat: Infinity,
                    duration: 2,
                    ease: "easeInOut",
                  }}
                />
                Live
              </div>
              <h1 className={styles.title}>Meme Wall</h1>
              <p className={styles.subtitle}>
                Fresh memes from the Magic Meme crowd.
              </p>
            </div>
            <div className={styles.titleActions}>
              <button
                className={styles.refreshBtn}
                onClick={load}
                disabled={loading}
                title="Refresh"
              >
                <RefreshCw
                  size={15}
                  className={loading ? styles.spinning : ""}
                />
              </button>
              <Link to="/#create" className={styles.createBtn}>
                ✏️ Create Meme
              </Link>
            </div>
          </div>

          <div className={styles.controls}>
            <div className={styles.tabs}>
              <button
                className={`${styles.tab} ${tab === "latest" ? styles.activeTab : ""}`}
                onClick={() => setTab("latest")}
              >
                <Clock size={14} />
                Latest
              </button>
              <button
                className={`${styles.tab} ${tab === "trending" ? styles.activeTab : ""}`}
                onClick={() => setTab("trending")}
              >
                <TrendingUp size={14} />
                Trending
              </button>
            </div>

            <div className={styles.searchWrap}>
              <Search size={15} className={styles.searchIcon} />
              <input
                className={styles.searchInput}
                placeholder="Search memes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className={styles.body}>
        {/* Loading skeleton */}
        {loading && (
          <div className={styles.skeletonGrid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={styles.skeletonCard}>
                <div className={styles.skeletonImage} />
                <div className={styles.skeletonFooter}>
                  <div className={styles.skeletonLine} />
                  <div className={styles.skeletonLineShort} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className={styles.error}>
            <span className={styles.errorEmoji}>⚠️</span>
            <h3>Backend unreachable</h3>
            <p>{error}</p>
            <button className={styles.retryBtn} onClick={load}>
              Try again
            </button>
          </div>
        )}

        {/* Results */}
        {!loading && !error && (
          <>
            <div className={styles.countRow}>
              <span className={styles.count}>
                {filtered.length} meme{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>

            <AnimatePresence mode="wait">
              {filtered.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {!search.trim() ? (
                    /* ── No memes in backend at all ── */
                    <div className={styles.emptyFull}>
                      <div className={styles.emptyHero}>
                        <motion.div
                          className={styles.emptyIconRing}
                          animate={{ scale: [1, 1.06, 1] }}
                          transition={{
                            repeat: Infinity,
                            duration: 3,
                            ease: "easeInOut",
                          }}
                        >
                          <Wand2 size={28} />
                        </motion.div>
                        <h2 className={styles.emptyTitle}>
                          The wall is empty!
                        </h2>
                        <p className={styles.emptySub}>
                          No one has posted a meme yet. Be the first — upload a
                          photo, let AI cook, and share it with the crowd.
                        </p>
                        <Link to="/#create" className={styles.emptyCtaBtn}>
                          ✨ Create the first meme
                        </Link>
                        <p className={styles.emptyHint}>
                          AI-powered · Takes 30 seconds · Instant share link
                        </p>
                      </div>

                      {/* Ghost grid — shows the shape of what will fill this wall */}
                      <div className={styles.ghostGrid}>
                        {Array.from({ length: 4 }).map((_, i) => (
                          <motion.div
                            key={i}
                            className={styles.ghostCard}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 + i * 0.07 }}
                          >
                            <div className={styles.ghostImage} />
                            <div className={styles.ghostFooter}>
                              <div className={styles.ghostLine} />
                              <div className={styles.ghostLineShort} />
                              <div className={styles.ghostReactions}>
                                {["😂", "🔥", "💀"].map((e) => (
                                  <span key={e} className={styles.ghostEmoji}>
                                    {e}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* ── Search returned nothing ── */
                    <div className={styles.emptySearch}>
                      <span className={styles.emptySearchIcon}>🔍</span>
                      <h3 className={styles.emptySearchTitle}>
                        No results for &ldquo;{search}&rdquo;
                      </h3>
                      <p className={styles.emptySearchSub}>
                        Try different keywords or clear your search.
                      </p>
                      <button
                        className={styles.clearSearchBtn}
                        onClick={() => setSearch("")}
                      >
                        Clear search
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key={`${tab}-${search}`}
                  className={styles.grid}
                  variants={container}
                  initial="hidden"
                  animate="show"
                >
                  {filtered.map((meme) => (
                    <motion.div key={meme.id} variants={cardAnim}>
                      <GalleryCard meme={meme} />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}
