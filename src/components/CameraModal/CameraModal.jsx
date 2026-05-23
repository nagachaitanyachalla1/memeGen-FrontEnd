import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, FlipHorizontal, RotateCcw, Check } from 'lucide-react';
import styles from './CameraModal.module.css';

export default function CameraModal({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [facingMode, setFacingMode] = useState('environment');
  const [captured, setCaptured] = useState(null);
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);

  const startCamera = useCallback(async (mode) => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setReady(false);
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Allow camera access in your browser and try again.'
          : 'Could not open the camera on this device.'
      );
    }
  }, []);

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [facingMode, startCamera]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleShutter = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    setCaptured(canvas.toDataURL('image/jpeg', 0.92));
  }, []);

  const handleUsePhoto = useCallback(() => {
    canvasRef.current.toBlob(
      (blob) => {
        const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
        onCapture(captured, file);
        onClose();
      },
      'image/jpeg',
      0.92
    );
  }, [captured, onCapture, onClose]);

  const handleRetake = useCallback(() => {
    setCaptured(null);
  }, []);

  const toggleCamera = useCallback(() => {
    setCaptured(null);
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  }, []);

  return (
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className={styles.modal}
        initial={{ scale: 0.93, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.93, opacity: 0, y: 20 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      >
        {/* Header */}
        <div className={styles.header}>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close camera">
            <X size={18} />
          </button>
          <span className={styles.headerTitle}>
            <Camera size={15} />
            Take a Photo
          </span>
          <button
            className={styles.flipBtn}
            onClick={toggleCamera}
            disabled={!!error || !!captured}
            aria-label="Flip camera"
          >
            <FlipHorizontal size={18} />
          </button>
        </div>

        {/* Viewfinder */}
        <div className={styles.viewfinder}>
          <canvas ref={canvasRef} className={styles.hiddenCanvas} />

          {/* Live video — hidden after capture */}
          <video
            ref={videoRef}
            className={styles.video}
            style={{ display: captured ? 'none' : 'block' }}
            autoPlay
            playsInline
            muted
            onCanPlay={() => setReady(true)}
          />

          {/* Captured still */}
          <AnimatePresence>
            {captured && (
              <motion.img
                key="captured"
                src={captured}
                alt="Captured"
                className={styles.capturedImg}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            )}
          </AnimatePresence>

          {/* Loading spinner */}
          {!ready && !error && !captured && (
            <div className={styles.loadingOverlay}>
              <div className={styles.spinner} />
              <p className={styles.loadingText}>Starting camera…</p>
            </div>
          )}

          {/* Permission / device error */}
          {error && (
            <div className={styles.errorOverlay}>
              <Camera size={44} className={styles.errorIcon} />
              <p className={styles.errorMsg}>{error}</p>
            </div>
          )}

          {/* Corner bracket guides (only during live view) */}
          {!captured && !error && (
            <>
              <span className={`${styles.corner} ${styles.tl}`} />
              <span className={`${styles.corner} ${styles.tr}`} />
              <span className={`${styles.corner} ${styles.bl}`} />
              <span className={`${styles.corner} ${styles.br}`} />
            </>
          )}
        </div>

        {/* Controls */}
        <div className={styles.controls}>
          {captured ? (
            <motion.div
              className={styles.confirmRow}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <button className={styles.retakeBtn} onClick={handleRetake}>
                <RotateCcw size={16} />
                Retake
              </button>
              <button className={styles.useBtn} onClick={handleUsePhoto}>
                <Check size={16} />
                Use Photo
              </button>
            </motion.div>
          ) : (
            <button
              className={styles.shutter}
              onClick={handleShutter}
              disabled={!!error || !ready}
              aria-label="Capture photo"
            >
              <span className={styles.shutterInner} />
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
