import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import styles from './AppLayout.module.css';

export default function AppLayout() {
  return (
    <div className={styles.layout}>
      <Navbar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <p>
          Made with ✨ by <span className={styles.brand}>Magic Meme</span> · Powered by AI · Built for the internet
        </p>
      </footer>
    </div>
  );
}
