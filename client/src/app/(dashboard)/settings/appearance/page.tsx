'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { Palette, Sun, Moon, Monitor, Save, CheckCircle, AlertCircle } from 'lucide-react';

type Theme = 'light' | 'dark' | 'system';

export default function AppearanceSettingsPage() {
  const [theme, setTheme] = useState<Theme>('light');
  const [fontSize, setFontSize] = useState('medium');
  const [compactMode, setCompactMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mounted, setMounted] = useState(false);

  // Load saved preferences on mount
  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('theme') as Theme || 'light';
    const savedFontSize = localStorage.getItem('fontSize') || 'medium';
    const savedCompactMode = localStorage.getItem('compactMode') === 'true';
    
    setTheme(savedTheme);
    setFontSize(savedFontSize);
    setCompactMode(savedCompactMode);
    
    applyTheme(savedTheme);
    applyFontSize(savedFontSize);
  }, []);

  const applyTheme = (selectedTheme: Theme) => {
    if (typeof window === 'undefined') return;
    
    const root = document.documentElement;
    
    if (selectedTheme === 'system') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', systemPrefersDark);
    } else {
      root.classList.toggle('dark', selectedTheme === 'dark');
    }
    
    // Save to localStorage
    localStorage.setItem('theme', selectedTheme);
  };

  const applyFontSize = (size: string) => {
    if (typeof window === 'undefined') return;
    
    const root = document.documentElement;
    root.classList.remove('text-sm', 'text-base', 'text-lg');
    if (size === 'small') root.classList.add('text-sm');
    else if (size === 'large') root.classList.add('text-lg');
    else root.classList.add('text-base');
    
    localStorage.setItem('fontSize', size);
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    applyTheme(newTheme);
    setMessage({ type: 'success', text: 'Tema değiştirildi!' });
    setTimeout(() => setMessage(null), 2000);
  };

  const handleFontSizeChange = (size: string) => {
    setFontSize(size);
    applyFontSize(size);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      localStorage.setItem('theme', theme);
      localStorage.setItem('fontSize', fontSize);
      localStorage.setItem('compactMode', String(compactMode));
      
      applyTheme(theme);
      applyFontSize(fontSize);
      
      setMessage({ type: 'success', text: 'Görünüm tercihleri kaydedildi!' });
    } catch {
      setMessage({ type: 'error', text: 'Kaydetme sırasında bir hata oluştu.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (!mounted) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Palette className="h-7 w-7 text-blue-600" />
          Görünüm Ayarları
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Arayüz görünümünü özelleştirin</p>
      </div>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          {message.text}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="dark:text-white">Tema</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => handleThemeChange('light')}
              className={`p-4 rounded-lg border-2 transition-all ${
                theme === 'light' 
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30' 
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-800'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <Sun className="h-8 w-8 text-yellow-500" />
                <span className="font-medium text-gray-900 dark:text-white">Açık</span>
              </div>
            </button>
            <button
              onClick={() => handleThemeChange('dark')}
              className={`p-4 rounded-lg border-2 transition-all ${
                theme === 'dark' 
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30' 
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-800'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <Moon className="h-8 w-8 text-indigo-500" />
                <span className="font-medium text-gray-900 dark:text-white">Koyu</span>
              </div>
            </button>
            <button
              onClick={() => handleThemeChange('system')}
              className={`p-4 rounded-lg border-2 transition-all ${
                theme === 'system' 
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30' 
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-800'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <Monitor className="h-8 w-8 text-gray-500 dark:text-gray-400" />
                <span className="font-medium text-gray-900 dark:text-white">Sistem</span>
              </div>
            </button>
          </div>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Mevcut tema: <strong className="text-gray-900 dark:text-white">{theme === 'light' ? 'Açık' : theme === 'dark' ? 'Koyu' : 'Sistem'}</strong>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="dark:text-white">Yazı Boyutu</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            {[
              { value: 'small', label: 'Küçük' },
              { value: 'medium', label: 'Orta' },
              { value: 'large', label: 'Büyük' },
            ].map((size) => (
              <button
                key={size.value}
                onClick={() => handleFontSizeChange(size.value)}
                className={`px-6 py-3 rounded-lg border-2 transition-all ${
                  fontSize === size.value 
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30' 
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-800'
                }`}
              >
                <span className={`font-medium text-gray-900 dark:text-white ${
                  size.value === 'small' ? 'text-sm' : size.value === 'large' ? 'text-lg' : 'text-base'
                }`}>
                  {size.label}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="dark:text-white">Diğer Seçenekler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Kompakt Mod</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Daha az boşlukla daha fazla içerik göster</p>
            </div>
            <button
              onClick={() => setCompactMode(!compactMode)}
              className={`w-12 h-6 rounded-full transition-colors ${compactMode ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}
            >
              <span className={`block w-4 h-4 bg-white rounded-full shadow transform transition-transform ${
                compactMode ? 'translate-x-7' : 'translate-x-1'
              }`} />
            </button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4" />
          {isSaving ? 'Kaydediliyor...' : 'Tercihleri Kaydet'}
        </Button>
      </div>
    </div>
  );
}
