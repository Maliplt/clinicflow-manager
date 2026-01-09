'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { Globe, Save, CheckCircle, AlertCircle } from 'lucide-react';

export default function LanguageSettingsPage() {
  const [language, setLanguage] = useState('tr');
  const [dateFormat, setDateFormat] = useState('dd/MM/yyyy');
  const [timeFormat, setTimeFormat] = useState('24h');
  const [timezone, setTimezone] = useState('Europe/Istanbul');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessage({ type: 'success', text: 'Dil ve bölge ayarları kaydedildi!' });
    } catch {
      setMessage({ type: 'error', text: 'Kaydetme sırasında bir hata oluştu.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Globe className="h-7 w-7 text-green-600" />
          Dil ve Bölge
        </h1>
        <p className="text-gray-600 mt-1">Dil, tarih ve saat formatı ayarları</p>
      </div>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          {message.text}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Dil</CardTitle>
        </CardHeader>
        <CardContent>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="tr">🇹🇷 Türkçe</option>
            <option value="en">🇬🇧 English</option>
            <option value="de">🇩🇪 Deutsch</option>
            <option value="ar">🇸🇦 العربية</option>
            <option value="fr">🇫🇷 Français</option>
            <option value="ru">🇷🇺 Русский</option>
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tarih Formatı</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: 'dd/MM/yyyy', label: 'Gün/Ay/Yıl', example: '09/01/2026' },
              { value: 'MM/dd/yyyy', label: 'Ay/Gün/Yıl', example: '01/09/2026' },
              { value: 'yyyy-MM-dd', label: 'Yıl-Ay-Gün', example: '2026-01-09' },
              { value: 'dd.MM.yyyy', label: 'Gün.Ay.Yıl', example: '09.01.2026' },
            ].map((format) => (
              <button
                key={format.value}
                onClick={() => setDateFormat(format.value)}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  dateFormat === format.value ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-medium">{format.label}</p>
                <p className="text-sm text-gray-500">{format.example}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saat Formatı</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <button
              onClick={() => setTimeFormat('24h')}
              className={`px-6 py-3 rounded-lg border-2 transition-all ${
                timeFormat === '24h' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-medium">24 Saat</p>
              <p className="text-sm text-gray-500">14:30</p>
            </button>
            <button
              onClick={() => setTimeFormat('12h')}
              className={`px-6 py-3 rounded-lg border-2 transition-all ${
                timeFormat === '12h' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-medium">12 Saat</p>
              <p className="text-sm text-gray-500">2:30 PM</p>
            </button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saat Dilimi</CardTitle>
        </CardHeader>
        <CardContent>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="Europe/Istanbul">İstanbul (GMT+3)</option>
            <option value="Europe/London">Londra (GMT+0)</option>
            <option value="Europe/Berlin">Berlin (GMT+1)</option>
            <option value="America/New_York">New York (GMT-5)</option>
            <option value="Asia/Dubai">Dubai (GMT+4)</option>
            <option value="Asia/Riyadh">Riyad (GMT+3)</option>
          </select>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4" />
          {isSaving ? 'Kaydediliyor...' : 'Ayarları Kaydet'}
        </Button>
      </div>
    </div>
  );
}
