'use client';

import { useEffect } from 'react';

export function ThemeInitializer() {
  useEffect(() => {
    // Load theme from localStorage on mount
    const savedTheme = localStorage.getItem('theme');
    const root = document.documentElement;
    
    console.log('[ThemeInitializer] Saved theme:', savedTheme);
    console.log('[ThemeInitializer] Current classes:', root.className);
    
    // If no saved theme, default to light and save it
    if (!savedTheme) {
      localStorage.setItem('theme', 'light');
      root.classList.remove('dark');
      console.log('[ThemeInitializer] No saved theme, defaulting to light');
      return;
    }
    
    if (savedTheme === 'system') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', systemPrefersDark);
      console.log('[ThemeInitializer] System theme, prefers dark:', systemPrefersDark);
      
      // Listen for system theme changes
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        if (localStorage.getItem('theme') === 'system') {
          root.classList.toggle('dark', e.matches);
        }
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else if (savedTheme === 'dark') {
      root.classList.add('dark');
      console.log('[ThemeInitializer] Applied dark mode');
    } else {
      // Light mode - explicitly remove dark class
      root.classList.remove('dark');
      console.log('[ThemeInitializer] Applied light mode, removed dark class');
    }
    
    console.log('[ThemeInitializer] Final classes:', root.className);
    
    // Also apply font size
    const savedFontSize = localStorage.getItem('fontSize') || 'medium';
    root.classList.remove('text-sm', 'text-base', 'text-lg');
    if (savedFontSize === 'small') root.classList.add('text-sm');
    else if (savedFontSize === 'large') root.classList.add('text-lg');
    else root.classList.add('text-base');
  }, []);

  return null;
}
