'use client';

import Link from 'next/link';
import { useAuthStore } from '@/stores';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Avatar } from '@/components/ui';
import { getRoleDisplayName } from '@/lib/utils';
import { 
  User, 
  Bell, 
  Palette, 
  Globe,
  ChevronRight,
  Lock,
  Monitor,
  Moon,
  Sun,
  Settings
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [theme, setThemeState] = useState<string | null>(null);
  const [language, setLanguage] = useState('tr');

  // Load theme from localStorage AND check actual DOM state on mount
  useEffect(() => {
    // Check if dark class is on document
    const isDarkMode = document.documentElement.classList.contains('dark');
    const savedTheme = localStorage.getItem('theme');
    
    // If no saved theme, determine from current DOM state
    if (!savedTheme) {
      const currentTheme = isDarkMode ? 'dark' : 'light';
      localStorage.setItem('theme', currentTheme);
      setThemeState(currentTheme);
    } else {
      setThemeState(savedTheme);
      // Sync DOM with saved theme
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, []);

  // Theme change handler - updates localStorage and DOM
  const setTheme = (newTheme: string) => {
    console.log('[Settings] Changing theme to:', newTheme);
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    console.log('[Settings] documentElement classes after change:', document.documentElement.className);
  };
  
  const settingsMenu = [
    {
      title: 'Hesap Ayarları',
      description: 'Profil bilgileri ve şifre değiştirme',
      icon: <User className="h-5 w-5" />,
      href: '/settings/account',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Bildirim Tercihleri',
      description: 'E-posta ve uygulama içi bildirimler',
      icon: <Bell className="h-5 w-5" />,
      href: '/settings/notifications',
      color: 'bg-pink-100 text-pink-600',
    },
    {
      title: 'Görünüm',
      description: 'Tema ve arayüz tercihleri',
      icon: <Palette className="h-5 w-5" />,
      href: '/settings/appearance',
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Dil ve Bölge',
      description: 'Dil, tarih formatı ve saat dilimi',
      icon: <Globe className="h-5 w-5" />,
      href: '/settings/language',
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Güvenlik',
      description: 'İki faktörlü kimlik doğrulama ve oturumlar',
      icon: <Lock className="h-5 w-5" />,
      href: '/settings/security',
      color: 'bg-red-100 text-red-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Ayarlar</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Kişisel tercihlerinizi yönetin</p>
      </div>

      {/* Quick Profile Overview */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Avatar name={user?.fullName} size="xl" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white">{user?.fullName}</h3>
              <p className="text-gray-600 dark:text-gray-400">{user?.email}</p>
              <Badge variant="primary" className="mt-2">
                {user?.role ? getRoleDisplayName(user.role) : ''}
              </Badge>
            </div>
            <Link href="/settings/account">
              <Button variant="outline">
                Profili Düzenle
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Settings Menu */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {settingsMenu.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${item.color}`}>
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">{item.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            Hızlı Ayarlar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-gray-700">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Tema</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">Arayüz renk teması</p>
            </div>
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors font-medium ${
                  theme === 'light' 
                    ? 'bg-white shadow text-blue-600 border border-blue-200' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Sun className="h-4 w-4" />
                Açık
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors font-medium ${
                  theme === 'dark' 
                    ? 'bg-gray-800 shadow text-blue-400 border border-blue-600' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Moon className="h-4 w-4" />
                Koyu
              </button>
            </div>
          </div>

          {/* Language */}
          <div className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-gray-700">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Dil</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">Arayüz dili</p>
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="tr">Türkçe</option>
              <option value="en">English</option>
              <option value="de">Deutsch</option>
              <option value="ar">العربية</option>
            </select>
          </div>

          {/* Notifications */}
          <div className="flex items-center justify-between py-4">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Masaüstü Bildirimleri</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">Tarayıcı bildirimleri al</p>
            </div>
            <button className="w-12 h-6 bg-blue-600 rounded-full relative">
              <span className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow" />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* App Info */}
      <Card>
        <CardHeader>
          <CardTitle>Uygulama Bilgileri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Sürüm</span>
              <span className="font-medium text-gray-900 dark:text-white">1.0.0</span>
            </div>
            <div className="flex justify-between py-2 border-b dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Son Güncelleme</span>
              <span className="font-medium text-gray-900 dark:text-white">9 Ocak 2026</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600 dark:text-gray-400">Ortam</span>
              <Badge>Production</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
