import { useEffect, useRef, useState } from 'react';

/**
 * Tracks theme changes after initial mount and returns alternating squash
 * animation classes plus an icon key so repeated toggles replay immediately.
 */
export function useThemeSquash(theme: 'dark' | 'light') {
  const prevThemeRef = useRef(theme);
  const [squashCount, setSquashCount] = useState(0);

  useEffect(() => {
    if (prevThemeRef.current !== theme) {
      prevThemeRef.current = theme;
      setSquashCount((count) => count + 1);
    }
  }, [theme]);

  const buttonSquashClass =
    squashCount === 0
      ? ''
      : squashCount % 2 === 0
        ? 'animate-theme-squash-a'
        : 'animate-theme-squash-b';

  const iconSquashClass = squashCount > 0 ? 'animate-theme-icon-squash' : '';

  return { squashCount, buttonSquashClass, iconSquashClass };
}
