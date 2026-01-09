'use client';

import { useState, useEffect } from 'react';

export default function ThemeTestPage() {
  const [theme, setTheme] = useState<string>('');
  const [htmlClasses, setHtmlClasses] = useState<string>('');

  useEffect(() => {
    setTheme(localStorage.getItem('theme') || 'not set');
    setHtmlClasses(document.documentElement.className);

    // Update every second
    const interval = setInterval(() => {
      setHtmlClasses(document.documentElement.className);
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const toggleTheme = (newTheme: 'light' | 'dark') => {
    localStorage.setItem('theme', newTheme);
    setTheme(newTheme);
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    setHtmlClasses(document.documentElement.className);
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Theme Test Page
      </h1>
      
      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <p className="text-gray-900 dark:text-white">
          <strong>Current theme in localStorage:</strong> {theme}
        </p>
        <p className="text-gray-900 dark:text-white mt-2">
          <strong>HTML element classes:</strong> <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{htmlClasses || 'none'}</code>
        </p>
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => toggleTheme('light')}
          className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg font-medium hover:bg-yellow-200"
        >
          Set Light Mode
        </button>
        <button
          onClick={() => toggleTheme('dark')}
          className="px-4 py-2 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-700"
        >
          Set Dark Mode
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border">
          <p className="text-gray-900 dark:text-white">White/Gray-800 Card</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">This should be dark text in light mode</p>
        </div>
        <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg border">
          <p className="text-gray-900 dark:text-white">Gray-100/Gray-700 Card</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">This should be dark text in light mode</p>
        </div>
      </div>

      <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
        <p className="text-blue-800 dark:text-blue-200">Blue themed text</p>
      </div>

      <div className="mt-8 p-4 border rounded-lg">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Color Test Swatches</h2>
        <div className="flex gap-2 flex-wrap">
          <span className="px-3 py-1 bg-gray-50 text-gray-900 rounded">gray-50/900</span>
          <span className="px-3 py-1 bg-gray-100 text-gray-900 rounded">gray-100/900</span>
          <span className="px-3 py-1 bg-gray-200 text-gray-900 rounded">gray-200/900</span>
          <span className="px-3 py-1 bg-gray-900 text-white rounded">gray-900/white</span>
        </div>
      </div>
    </div>
  );
}
