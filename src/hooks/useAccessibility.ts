import { useState, useEffect } from 'react';

export function useAccessibility() {
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('pranapulse_high_contrast') === 'true';
    }
    return false;
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute(
        'data-high-contrast',
        highContrast ? 'true' : 'false'
      );
      localStorage.setItem('pranapulse_high_contrast', String(highContrast));
    }
  }, [highContrast]);

  const toggleHighContrast = () => {
    setHighContrast((prev) => !prev);
  };

  return {
    highContrast,
    toggleHighContrast,
  };
}
