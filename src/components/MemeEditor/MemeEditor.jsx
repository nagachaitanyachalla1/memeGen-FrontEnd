import { useState, useRef, useCallback } from "react";
import { motion, useMotionValue } from "framer-motion";
import { Download, Link2, Send, Check } from "lucide-react";
import clsx from "clsx";
import styles from "./MemeEditor.module.css";
import { exportMemeAsPng, getMemeDataUrl } from "../../utils/exportImage";
import { saveMemeToBackend } from "../../utils/api";

const COLORS = [
  { label: "White", value: "#ffffff" },
  { label: "Black", value: "#000000" },
  { label: "Yellow", value: "#FFE600" },
  { label: "Red", value: "#ff3b3b" },
  { label: "Cyan", value: "#00eaff" },
  { label: "Green", value: "#00e676" },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function MemeEditor({
  imageUrl,
  initialTopText,
  initialBottomText,
  toneKey,
  showToast,
  onPublish,
}) {
  const memeRef = useRef(null);
  const [topText, setTopText] = useState(initialTopText || "");
  const [bottomText, setBottomText] = useState(initialBottomText || "");
  const topX = useMotionValue(0);
  const topY = useMotionValue(0);
  const bottomX = useMotionValue(0);
  const bottomY = useMotionValue(0);
  const [fontSize, setFontSize] = useState(28);
  const [textColor, setTextColor] = useState("#ffffff");
  const [outline, setOutline] = useState(true);
  const [shadow, setShadow] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [publishedId, setPublishedId] = useState(null); // set after backend save

  const textStyle = { fontSize: `${fontSize}px`, color: textColor };

  const textClassName = clsx(
    styles.memeText,
    outline && styles.outlined,
    shadow && styles.shadowed,
  );

  const updateDragPosition = useCallback(
    (xValue, yValue) => (_event, info) => {
      const canvasRect = memeRef.current?.getBoundingClientRect();
      const maxX = canvasRect ? canvasRect.width * 0.46 : 160;
      const maxY = canvasRect ? canvasRect.height * 0.46 : 220;

      xValue.set(clamp(xValue.get() + info.offset.x, -maxX, maxX));
      yValue.set(clamp(yValue.get() + info.offset.y, -maxY, maxY));
    },
    [],
  );

  const handleResetPositions = useCallback(() => {
    topX.set(0);
    topY.set(0);
    bottomX.set(0);
    bottomY.set(0);
  }, [topX, topY, bottomX, bottomY]);

  const handleDownload = useCallback(async () => {
    try {
      showToast("Preparing download...", "success");
      await exportMemeAsPng(memeRef.current, `magic-meme-${Date.now()}.png`);
      showToast("Meme downloaded! 🎉", "success");
    } catch {
      showToast("Download failed — try again.", "error");
    }
  }, [showToast]);

  const handleCopyLink = useCallback(() => {
    if (!publishedId) {
      showToast("Publish your meme first to get a share link!", "error");
      return;
    }
    const url = `${window.location.origin}/m/${publishedId}`;
    navigator.clipboard.writeText(url).then(() => {
      showToast("Link copied to clipboard! 🔗", "success");
    });
  }, [publishedId, showToast]);

  const handlePublish = useCallback(async () => {
    if (publishedId) return; // already published
    setPublishing(true);
    try {
      // Export the CSS-rendered meme canvas (image + text overlay) as a single PNG dataUrl
      const imageDataUrl = await getMemeDataUrl(memeRef.current);
      const meme = await saveMemeToBackend({
        imageDataUrl,
        topText,
        bottomText,
        tone: toneKey || "custom",
      });
      setPublishedId(meme.id);
      showToast("Meme published to gallery! 🚀", "success");
      if (onPublish) onPublish(meme.id);
    } catch (err) {
      console.error("Publish error:", err);
      showToast("Publish failed — is the backend running?", "error");
    } finally {
      setPublishing(false);
    }
  }, [publishedId, topText, bottomText, toneKey, showToast, onPublish]);

  return (
    <div className={styles.editorContainer}>
      {/* ── Canvas ── */}
      <div className={styles.canvasWrapper}>
        <div ref={memeRef} className={styles.memeCanvas}>
          <img
            src={imageUrl}
            alt="meme base"
            className={styles.memeImage}
            crossOrigin="anonymous"
          />
          {topText && (
            <motion.p
              className={clsx(textClassName, styles.topText)}
              style={{ ...textStyle, x: topX, y: topY }}
              drag
              dragElastic={0.03}
              dragMomentum={false}
              dragConstraints={memeRef}
              onDragEnd={updateDragPosition(topX, topY)}
            >
              {topText}
            </motion.p>
          )}
          {bottomText && (
            <motion.p
              className={clsx(textClassName, styles.bottomText)}
              style={{ ...textStyle, x: bottomX, y: bottomY }}
              drag
              dragElastic={0.03}
              dragMomentum={false}
              dragConstraints={memeRef}
              onDragEnd={updateDragPosition(bottomX, bottomY)}
            >
              {bottomText}
            </motion.p>
          )}
        </div>
        <div className={styles.canvasHint}>
          <span>
            Drag caption text directly on image. What you see is what gets
            exported.
          </span>
        </div>
      </div>

      {/* ── Controls ── */}
      <div className={styles.controls}>
        <div className={styles.controlsInner}>
          <h3 className={styles.controlsHeading}>Edit Meme</h3>

          <div className={styles.controlGroup}>
            <label className={styles.label}>Top Text</label>
            <input
              className={styles.textInput}
              value={topText}
              onChange={(e) => setTopText(e.target.value.toUpperCase())}
              placeholder="TOP CAPTION..."
              maxLength={80}
            />
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.label}>Bottom Text</label>
            <input
              className={styles.textInput}
              value={bottomText}
              onChange={(e) => setBottomText(e.target.value.toUpperCase())}
              placeholder="BOTTOM CAPTION..."
              maxLength={80}
            />
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.label}>Font Size — {fontSize}px</label>
            <input
              type="range"
              min={14}
              max={64}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
            />
            <div className={styles.rangeHints}>
              <span>Small</span>
              <span>Large</span>
            </div>
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.label}>Text Color</label>
            <div className={styles.colorGrid}>
              {COLORS.map(({ label, value }) => (
                <motion.button
                  key={value}
                  className={clsx(
                    styles.colorBtn,
                    textColor === value && styles.activeColor,
                  )}
                  style={{
                    background: value,
                    border:
                      value === "#ffffff"
                        ? "2px solid #e0e0e0"
                        : "2px solid transparent",
                  }}
                  onClick={() => setTextColor(value)}
                  whileTap={{ scale: 0.9 }}
                  title={label}
                />
              ))}
            </div>
          </div>

          <div className={styles.toggleRow}>
            <label className={styles.toggleItem}>
              <input
                type="checkbox"
                checked={outline}
                onChange={(e) => setOutline(e.target.checked)}
                className={styles.checkbox}
              />
              <span className={styles.toggleLabel}>Text Outline</span>
            </label>
            <label className={styles.toggleItem}>
              <input
                type="checkbox"
                checked={shadow}
                onChange={(e) => setShadow(e.target.checked)}
                className={styles.checkbox}
              />
              <span className={styles.toggleLabel}>Drop Shadow</span>
            </label>
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.label}>Text Position</label>
            <button
              type="button"
              className={styles.resetPosBtn}
              onClick={handleResetPositions}
            >
              Reset to default
            </button>
          </div>

          <div className={styles.divider} />

          <div className={styles.actionGroup}>
            <motion.button
              className={styles.actionBtn}
              onClick={handleDownload}
              whileTap={{ scale: 0.97 }}
            >
              <div className={styles.actionBtnInner}>
                <Download size={18} />
                <span>Download PNG</span>
              </div>
            </motion.button>

            <motion.button
              className={clsx(
                styles.actionBtn,
                styles.secondaryBtn,
                publishedId && styles.publishedBtn,
              )}
              onClick={handlePublish}
              disabled={publishing || !!publishedId}
              whileTap={{ scale: 0.97 }}
            >
              <div className={styles.actionBtnInner}>
                {publishedId ? <Check size={18} /> : <Send size={18} />}
                <span>
                  {publishing
                    ? "Publishing..."
                    : publishedId
                      ? "Published!"
                      : "Publish to Gallery"}
                </span>
              </div>
            </motion.button>

            <motion.button
              className={clsx(
                styles.actionBtn,
                styles.secondaryBtn,
                !publishedId && styles.dimmedBtn,
              )}
              onClick={handleCopyLink}
              whileTap={{ scale: 0.97 }}
            >
              <div className={styles.actionBtnInner}>
                <Link2 size={18} />
                <span>
                  {publishedId
                    ? "Copy Share Link"
                    : "Publish first → Copy Link"}
                </span>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
