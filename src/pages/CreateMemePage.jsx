import { useState, useCallback, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowLeft,
  ChevronRight,
  Zap,
  Smartphone,
  MessageSquare,
  Loader2,
  X,
  ArrowRight,
} from "lucide-react";
import UploadCard from "../components/UploadCard/UploadCard";
import SuggestionGrid from "../components/SuggestionGrid/SuggestionGrid";
import MemeEditor from "../components/MemeEditor/MemeEditor";
import Toast from "../components/Toast/Toast";
import Button from "../components/Button/Button";
import HowItWorks from "../components/HowItWorks/HowItWorks";
import FeatureHighlights from "../components/FeatureHighlights/FeatureHighlights";
import MemeShowcase from "../components/MemeShowcase/MemeShowcase";
import { generateSuggestions } from "../utils/api";
import meme1 from "../assets/meme_1.png";
import meme2 from "../assets/meme_2.png";
import meme3 from "../assets/meme_3.png";
import styles from "./CreateMemePage.module.css";

const pageAnim = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
  transition: { duration: 0.3, ease: "easeOut" },
};

const BADGES = [
  { icon: Sparkles, label: "AI Captions" },
  { icon: Zap, label: "Live Reactions" },
  { icon: Smartphone, label: "Mobile Ready" },
  { icon: MessageSquare, label: "Shareable Links" },
];

const TONE_PRESETS = [
  "savage",
  "desi roast",
  "gen-z chaos",
  "student-life",
  "relationship drama",
  "wholesome funny",
  "dramatic",
  "Hinglish",
  "dark but safe",
  "family group humor",
];

export default function CreateMemePage() {
  const [step, setStep] = useState("upload");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [toneInput, setToneInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [publishedId, setPublishedId] = useState(null);
  const [toast, setToast] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const topRef = useRef(null);
  const uploadSectionRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const scrollTop = useCallback(() => {
    setTimeout(
      () =>
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    );
  }, []);

  const scrollToUpload = useCallback(() => {
    const section = uploadSectionRef.current;
    if (!section) return;

    const navHeight =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--nav-height",
        ),
      ) || 68;
    const top =
      section.getBoundingClientRect().top + window.scrollY - navHeight;

    window.scrollTo({ top, behavior: "smooth" });
  }, []);

  const openCreateSection = useCallback(() => {
    setStep("upload");
    window.setTimeout(scrollToUpload, 50);
    window.setTimeout(scrollToUpload, 450);
  }, [scrollToUpload]);

  useEffect(() => {
    if (location.hash === "#create") {
      openCreateSection();
    }
  }, [location.hash, openCreateSection]);

  useEffect(() => {
    window.addEventListener("magic-meme:create", openCreateSection);
    return () =>
      window.removeEventListener("magic-meme:create", openCreateSection);
  }, [openCreateSection]);

  const handleImageUpload = useCallback((dataUrl, file) => {
    setUploadedImage(dataUrl);
    setUploadedFile(file);
  }, []);

  const handleClearImage = useCallback(() => {
    setUploadedImage(null);
    setUploadedFile(null);
    setToneInput("");
    setSuggestions([]);
    setStep("upload");
    setSelectedSuggestion(null);
  }, []);

  const handleChipClick = useCallback((tone) => {
    setToneInput((prev) => (prev === tone ? "" : tone));
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!uploadedFile) return;
    setGenerating(true);
    try {
      const tone = toneInput.trim() || null;
      const enriched = await generateSuggestions(uploadedFile, tone);
      setSuggestions(enriched);
      setStep("suggestions");
      scrollTop();
    } catch (err) {
      console.error("Suggest API error:", err);
      showToast(
        err.status === 503
          ? err.message
          : "Could not reach the backend. Try after sometime",
        "error",
      );
    } finally {
      setGenerating(false);
    }
  }, [uploadedFile, toneInput, showToast, scrollTop]);

  const handleSelectSuggestion = useCallback(
    (suggestion) => {
      setSelectedSuggestion(suggestion);
      setStep("editor");
      scrollTop();
    },
    [scrollTop],
  );

  const handlePublished = useCallback(
    (id) => {
      setPublishedId(id);
      setStep("share");
      scrollTop();
    },
    [scrollTop],
  );

  const handleReset = useCallback(() => {
    setStep("upload");
    setUploadedImage(null);
    setUploadedFile(null);
    setToneInput("");
    setSuggestions([]);
    setSelectedSuggestion(null);
    setPublishedId(null);
  }, []);

  return (
    <div className={styles.page} ref={topRef}>
      <AnimatePresence mode="wait">
        {/* ── Step: Upload (full landing page) ── */}
        {step === "upload" && (
          <motion.div key="upload" {...pageAnim}>
            {/* ── 1. Hero ── */}
            <div className={styles.heroWrap}>
              <section className={styles.newHero}>
                {/* Left column: text + CTAs */}
                <div className={styles.heroLeft}>
                  <motion.div
                    className={styles.heroBadge}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.05 }}
                  >
                    <Sparkles size={13} /> AI-powered meme maker
                  </motion.div>

                  <motion.h1
                    className={styles.heroHeadline}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12, duration: 0.55 }}
                  >
                    Turn any photo into
                    <span className={styles.gradientWord}> viral memes</span>
                    <br />
                    instantly. ✨
                  </motion.h1>

                  <motion.p
                    className={styles.heroSub}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22, duration: 0.5 }}
                  >
                    Upload any photo, let AI generate 6 funny meme ideas, edit
                    the best one, and share it with the world — all in under a
                    minute.
                  </motion.p>

                  <motion.div
                    className={styles.heroCtas}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.45 }}
                  >
                    <motion.button
                      className={styles.ctaPrimary}
                      onClick={scrollToUpload}
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <Sparkles size={16} />
                      Start Creating
                      <ArrowRight size={16} />
                    </motion.button>
                    <Link to="/gallery" className={styles.ctaSecondary}>
                      Explore Memes →
                    </Link>
                  </motion.div>

                  <motion.div
                    className={styles.badges}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    {BADGES.map(({ icon: Icon, label }) => (
                      <span key={label} className={styles.badge}>
                        <Icon size={12} />
                        {label}
                      </span>
                    ))}
                  </motion.div>
                </div>

                {/* Right column: floating meme cards (desktop only) */}
                <div className={styles.heroRight}>
                  <div className={styles.floatingCards}>
                    <div className={styles.glowOrb1} />
                    <div className={styles.glowOrb2} />

                    {/* AI caption pill — sits at top, above all cards */}
                    <div className={styles.aiPill}>
                      <Sparkles size={11} />
                      AI picked this caption
                    </div>

                    {/* Background card — left */}
                    <motion.div
                      className={`${styles.heroCard} ${styles.bgCard} ${styles.bgCardLeft}`}
                      style={{ rotate: -4 }}
                      animate={{ y: [0, -6, 0] }}
                      whileHover={{ scale: 1.03 }}
                      transition={{
                        repeat: Infinity,
                        duration: 3.8,
                        ease: "easeInOut",
                        delay: 1.0,
                      }}
                    >
                      <img
                        src={meme1}
                        className={styles.heroCardImg}
                        alt="meme"
                      />
                    </motion.div>

                    {/* Background card — right */}
                    <motion.div
                      className={`${styles.heroCard} ${styles.bgCard} ${styles.bgCardRight}`}
                      style={{ rotate: 4 }}
                      animate={{ y: [0, -5, 0] }}
                      whileHover={{ scale: 1.03 }}
                      transition={{
                        repeat: Infinity,
                        duration: 4.2,
                        ease: "easeInOut",
                        delay: 1.6,
                      }}
                    >
                      <img
                        src={meme2}
                        className={styles.heroCardImg}
                        alt="meme"
                      />
                    </motion.div>

                    {/* Main card — front center */}
                    <motion.div
                      className={`${styles.heroCard} ${styles.mainCard}`}
                      style={{ rotate: -1.5 }}
                      animate={{ y: [0, -12, 0] }}
                      whileHover={{ scale: 1.04 }}
                      transition={{
                        repeat: Infinity,
                        duration: 3.4,
                        ease: "easeInOut",
                      }}
                    >
                      <img
                        src={meme3}
                        className={styles.heroCardImg}
                        alt="meme"
                      />
                    </motion.div>
                  </div>
                </div>
              </section>
            </div>

            {/* ── 2. Meme Showcase ── */}
            <MemeShowcase />

            {/* ── 3. How It Works ── */}
            <HowItWorks />

            {/* ── 4. Upload Section ── */}
            <section className={styles.uploadSection} ref={uploadSectionRef}>
              <div className={styles.uploadSectionInner}>
                <div className={styles.uploadSectionHeader}>
                  <span className={styles.uploadSectionTag}>
                    <Sparkles size={12} /> Create your meme
                  </span>
                  <h2 className={styles.uploadSectionTitle}>
                    Drop a photo, get 6 AI memes
                  </h2>
                  <p className={styles.uploadSectionSub}>
                    Upload from your gallery, paste an image, or snap one with
                    your camera. AI picks the funniest angles — you just pick
                    the winner.
                  </p>
                </div>

                <div className={styles.uploadFlow}>
                  <UploadCard
                    onImageUpload={handleImageUpload}
                    uploadedImage={uploadedImage}
                    onClear={handleClearImage}
                  />

                  {/* Tone selector — appears after image upload */}
                  <AnimatePresence>
                    {uploadedImage && !generating && (
                      <motion.div
                        className={styles.toneSelector}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className={styles.toneLabelRow}>
                          <span className={styles.toneLabel}>Vibe</span>
                          <span className={styles.toneOptional}>
                            optional — skip to let AI decide
                          </span>
                        </div>
                        <div className={styles.toneChips}>
                          {TONE_PRESETS.map((tone) => (
                            <motion.button
                              key={tone}
                              className={`${styles.chip} ${toneInput === tone ? styles.chipActive : ""}`}
                              onClick={() => handleChipClick(tone)}
                              whileTap={{ scale: 0.94 }}
                            >
                              {tone}
                            </motion.button>
                          ))}
                        </div>
                        <div className={styles.toneInputRow}>
                          <input
                            className={styles.toneCustomInput}
                            value={toneInput}
                            onChange={(e) => setToneInput(e.target.value)}
                            placeholder="or describe your own vibe…"
                            maxLength={60}
                          />
                          {toneInput && (
                            <button
                              className={styles.toneClearBtn}
                              onClick={() => setToneInput("")}
                              aria-label="Clear vibe"
                            >
                              <X size={13} />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {uploadedImage && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{ width: "100%" }}
                    >
                      <Button
                        size="lg"
                        fullWidth
                        onClick={handleGenerate}
                        disabled={generating}
                      >
                        {generating ? (
                          <>
                            <Loader2 size={18} className={styles.spinner} />
                            AI is cooking…
                          </>
                        ) : (
                          <>
                            <Sparkles size={18} />
                            {toneInput.trim()
                              ? `Generate "${toneInput.trim()}" memes`
                              : "Generate Meme Ideas"}
                            <ChevronRight size={18} />
                          </>
                        )}
                      </Button>
                      {generating && (
                        <p className={styles.generatingHint}>
                          {toneInput.trim()
                            ? `Crafting 6 memes with a "${toneInput.trim()}" vibe ✨`
                            : "AI is picking the 6 funniest vibes for your photo ✨"}
                        </p>
                      )}
                    </motion.div>
                  )}
                </div>
              </div>
            </section>

            {/* ── 5. Feature Highlights ── */}
            <FeatureHighlights />
          </motion.div>
        )}

        {/* ── Step: Suggestions ── */}
        {step === "suggestions" && (
          <motion.div key="suggestions" {...pageAnim}>
            <div className={styles.stepPage}>
              <div className={styles.stepHeader}>
                <button
                  className={styles.backBtn}
                  onClick={() => setStep("upload")}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <div>
                  <h2 className={styles.stepTitle}>Pick your meme 🎯</h2>
                  <p className={styles.stepSub}>
                    AI generated 6 ideas from your photo
                    {toneInput.trim()
                      ? ` with a "${toneInput.trim()}" vibe`
                      : ""}
                    . Choose one to start editing.
                  </p>
                </div>
              </div>

              <div className={styles.uploadPreviewStrip}>
                <img
                  src={uploadedImage}
                  alt="your upload"
                  className={styles.stripImage}
                />
                <div className={styles.stripText}>
                  <span className={styles.stripLabel}>Your photo</span>
                  {toneInput.trim() && (
                    <span className={styles.stripTone}>
                      Vibe: {toneInput.trim()}
                    </span>
                  )}
                  <button
                    className={styles.stripChange}
                    onClick={handleClearImage}
                  >
                    Change photo
                  </button>
                </div>
              </div>

              <SuggestionGrid
                suggestions={suggestions}
                imageUrl={uploadedImage}
                onSelect={handleSelectSuggestion}
              />
            </div>
          </motion.div>
        )}

        {/* ── Step: Editor ── */}
        {step === "editor" && selectedSuggestion && (
          <motion.div key="editor" {...pageAnim}>
            <div className={styles.stepPage}>
              <div className={styles.stepHeader}>
                <button
                  className={styles.backBtn}
                  onClick={() => setStep("suggestions")}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <div>
                  <h2 className={styles.stepTitle}>Edit your meme ✏️</h2>
                  <p className={styles.stepSub}>
                    Customize the text, colors, and style — then export or
                    share!
                  </p>
                </div>
              </div>

              <MemeEditor
                imageUrl={uploadedImage}
                initialTopText={selectedSuggestion.topText}
                initialBottomText={selectedSuggestion.bottomText}
                toneKey={selectedSuggestion.toneKey}
                onPublish={handlePublished}
                showToast={showToast}
              />
            </div>
          </motion.div>
        )}

        {/* ── Step: Share ── */}
        {step === "share" && (
          <motion.div key="share" {...pageAnim}>
            <div className={styles.sharePage}>
              <motion.div
                className={styles.shareCard}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                <div className={styles.shareTop}>
                  <div className={styles.shareEmoji}>🎉</div>
                  <h2 className={styles.shareTitle}>Meme published!</h2>
                  <p className={styles.shareSub}>
                    Your meme is now live on the gallery. Share it with the
                    world!
                  </p>
                  {publishedId && (
                    <div className={styles.shareUrl}>
                      <span className={styles.shareUrlText}>
                        {window.location.origin}/m/{publishedId}
                      </span>
                    </div>
                  )}
                </div>

                <div className={styles.shareActions}>
                  <Button
                    size="lg"
                    fullWidth
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/m/${publishedId}`,
                      );
                      showToast("Link copied! 🔗", "success");
                    }}
                  >
                    Copy Share Link
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    fullWidth
                    onClick={() => navigate("/gallery")}
                  >
                    View in Gallery
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    fullWidth
                    onClick={handleReset}
                  >
                    Create Another Meme
                  </Button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
