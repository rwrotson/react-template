import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import { APP_NAME } from '@/shared/config';

import styles from './home-page.module.css';

/** Landing page. */
export function HomePage(): ReactNode {
  return (
    <section className={styles.page}>
      <h1 className={styles.title}>{APP_NAME}</h1>
      <p className={styles.lead}>
        A React template with Feature-Sliced Design, typed routing, and strict architecture checks.
      </p>
      <Link to="/notes" className={styles.link}>
        Open notes
      </Link>
    </section>
  );
}
