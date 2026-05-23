import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { ImagePlus, Upload, X, Camera, Clipboard } from 'lucide-react';
import CameraModal from '../CameraModal/CameraModal';
import styles from './UploadCard.module.css';
import clsx from 'clsx';

export default function UploadCard({ onImageUpload, uploadedImage, onClear }) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [pasting, setPasting] = useState(false);

  const handleImageFile = useCallback(
    (file) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => onImageUpload(e.target.result, file);
      reader.readAsDataURL(file);
    },
    [onImageUpload],
  );

  const onDrop = useCallback(
    (accepted) => handleImageFile(accepted[0]),
    [handleImageFile],
  );

  const handlePaste = useCallback(
    (event) => {
      const items = Array.from(event.clipboardData?.items || []);
      const imageItem = items.find((item) => item.type.startsWith('image/'));
      if (!imageItem) return;

      event.preventDefault();
      const blob = imageItem.getAsFile();
      if (!blob) return;

      const extension = blob.type.split('/')[1] || 'png';
      const file = new File([blob], `pasted-image-${Date.now()}.${extension}`, {
        type: blob.type,
      });

      setPasting(true);
      handleImageFile(file);
      window.setTimeout(() => setPasting(false), 500);
    },
    [handleImageFile],
  );

  useEffect(() => {
    if (uploadedImage || cameraOpen) return undefined;
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [uploadedImage, cameraOpen, handlePaste]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    maxFiles: 1,
    onDrop,
  });

  const handleCapture = useCallback(
    (dataUrl, file) => {
      onImageUpload(dataUrl, file);
    },
    [onImageUpload]
  );

  if (uploadedImage) {
    return (
      <motion.div
        className={styles.previewCard}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className={styles.previewImageWrap}>
          <img src={uploadedImage} alt="Uploaded" className={styles.previewImage} />
          <button className={styles.clearBtn} onClick={onClear} aria-label="Remove image">
            <X size={16} />
          </button>
        </div>
        <div className={styles.previewInfo}>
          <span className={styles.previewLabel}>Photo ready!</span>
          <span className={styles.previewSub}>Click below to generate meme ideas ✨</span>
        </div>
      </motion.div>
    );
  }

  return (
    <>
      <div className={styles.uploadRoot}>
        {/* Drag-drop / browse zone */}
        <motion.div
          {...getRootProps()}
          className={clsx(
            styles.dropzone,
            isDragActive && styles.dragging,
            pasting && styles.pasting,
          )}
          onPaste={handlePaste}
          tabIndex={0}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <input {...getInputProps()} />

          <motion.div
            className={styles.iconWrap}
            animate={isDragActive ? { scale: 1.15, rotate: 5 } : { scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            {isDragActive ? (
              <Upload size={32} className={styles.uploadIcon} />
            ) : (
              <ImagePlus size={32} className={styles.uploadIcon} />
            )}
          </motion.div>

          <div className={styles.text}>
            {isDragActive ? (
              <p className={styles.heading}>Drop it like it's hot 🔥</p>
            ) : (
              <>
                <p className={styles.heading}>Drop your photo here</p>
                <p className={styles.sub}>or click to browse your files</p>
              </>
            )}
          </div>

          <div className={styles.pasteHint}>
            <Clipboard size={14} />
            <span>Paste with Ctrl+V / Cmd+V</span>
          </div>

          <div className={styles.formats}>
            <span>JPG</span>
            <span>PNG</span>
            <span>GIF</span>
            <span>WEBP</span>
          </div>
        </motion.div>

        {/* Divider */}
        <div className={styles.divider}>
          <span className={styles.dividerLine} />
          <span className={styles.dividerText}>or</span>
          <span className={styles.dividerLine} />
        </div>

        {/* Camera button */}
        <motion.button
          className={styles.cameraBtn}
          onClick={() => setCameraOpen(true)}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
        >
          <Camera size={18} className={styles.cameraBtnIcon} />
          Take a photo with your camera
        </motion.button>
      </div>

      {/* Camera modal — portal-style via AnimatePresence */}
      <AnimatePresence>
        {cameraOpen && (
          <CameraModal
            onCapture={handleCapture}
            onClose={() => setCameraOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
