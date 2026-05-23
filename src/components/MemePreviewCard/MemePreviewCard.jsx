import styles from './MemePreviewCard.module.css';
import clsx from 'clsx';

export default function MemePreviewCard({
  imageUrl,
  topText,
  bottomText,
  gradient,
  fontSize = 22,
  textColor = '#ffffff',
  outlined = true,
  shadowed = true,
  compact = false,
}) {
  return (
    <div className={clsx(styles.card, compact && styles.compact)}>
      {imageUrl ? (
        <img src={imageUrl} alt="meme" className={styles.image} />
      ) : (
        <div className={styles.placeholder} style={{ background: gradient }} />
      )}
      {topText && (
        <p
          className={clsx(styles.text, styles.top, outlined && styles.outlined, shadowed && styles.shadowed)}
          style={{ fontSize: `${fontSize}px`, color: textColor }}
        >
          {topText}
        </p>
      )}
      {bottomText && (
        <p
          className={clsx(styles.text, styles.bottom, outlined && styles.outlined, shadowed && styles.shadowed)}
          style={{ fontSize: `${fontSize}px`, color: textColor }}
        >
          {bottomText}
        </p>
      )}
    </div>
  );
}
