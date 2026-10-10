import { useEffect } from 'react';

import { type Theme, useThemeStore } from './theme-store';

/** Sets `data-theme` on `root`; `system` removes it so the media query decides. */
export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement): void {
  if (theme === 'system') {
    delete root.dataset['theme'];
  } else {
    root.dataset['theme'] = theme;
  }
}

/** Keeps the document theme in sync with the selected theme. */
export function useApplyTheme(): void {
  const theme = useThemeStore((state) => state.theme);
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);
}
