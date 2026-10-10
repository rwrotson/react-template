import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import styles from './home-page.module.css';

/** Landing page. */
export function HomePage(): ReactNode {
  return (
    <section className={styles.page}>
      <h1 className={styles.title}>React App</h1>
      <p className={styles.lead}>
        A React template with Feature-Sliced Design, typed routing, and strict architecture checks.
      </p>
      <Link to="/notes" className={styles.link}>
        Open notes
      </Link>
    </section>
  );
}
