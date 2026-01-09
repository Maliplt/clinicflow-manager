'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { Bell, Mail, CheckCircle, Save, AlertCircle } from 'lucide-react';

export default function NotificationSettingsPage() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    taskReminders: true,
    appointmentReminders: true,
    patientUpdates: true,
    systemAlerts: true,
    dailySummary: false,
    weeklySummary: true,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessage({ type: 'success', text: 'Bildirim tercihleri kaydedildi!' });
    } catch {
      setMessage({ type: 'error', text: 'Kaydetme sırasında bir hata oluştu.' });
    } finally {
      setIsSaving(false);
    }
  };

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      className={`w-12 h-6 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-300'}`}
    >
      <span className={`block w-4 h-4 bg-white rounded-full shadow transform transition-transform ${
        checked ? 'translate-x-7' : 'translate-x-1'
      }`} />
    </button>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Bell className="h-7 w-7 text-pink-600" />
          Bildirim Tercihleri
        </h1>
        <p className="text-gray-600 mt-1">Hangi bildirimleri almak istediğinizi seçin</p>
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
          <CardTitle>Genel Bildirimler</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b">
            <div>
              <p className="font-medium text-gray-900">E-posta Bildirimleri</p>
              <p className="text-sm text-gray-500">Önemli güncellemeler için e-posta al</p>
            </div>
            <Toggle checked={settings.emailNotifications} onChange={() => setSettings({ ...settings, emailNotifications: !settings.emailNotifications })} />
          </div>
          <div className="flex items-center justify-between py-3 border-b">
            <div>
              <p className="font-medium text-gray-900">Push Bildirimleri</p>
              <p className="text-sm text-gray-500">Tarayıcı bildirimleri al</p>
            </div>
            <Toggle checked={settings.pushNotifications} onChange={() => setSettings({ ...settings, pushNotifications: !settings.pushNotifications })} />
          </div>
          <div className="flex items-center justify-between py-3 border-b">
            <div>
              <p className="font-medium text-gray-900">Görev Hatırlatmaları</p>
              <p className="text-sm text-gray-500">Yaklaşan görevler için hatırlatma</p>
            </div>
            <Toggle checked={settings.taskReminders} onChange={() => setSettings({ ...settings, taskReminders: !settings.taskReminders })} />
          </div>
          <div className="flex items-center justify-between py-3 border-b">
            <div>
              <p className="font-medium text-gray-900">Randevu Hatırlatmaları</p>
              <p className="text-sm text-gray-500">Yaklaşan randevular için hatırlatma</p>
            </div>
            <Toggle checked={settings.appointmentReminders} onChange={() => setSettings({ ...settings, appointmentReminders: !settings.appointmentReminders })} />
          </div>
          <div className="flex items-center justify-between py-3 border-b">
            <div>
              <p className="font-medium text-gray-900">Hasta Güncellemeleri</p>
              <p className="text-sm text-gray-500">Hasta durumu değişiklikleri</p>
            </div>
            <Toggle checked={settings.patientUpdates} onChange={() => setSettings({ ...settings, patientUpdates: !settings.patientUpdates })} />
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium text-gray-900">Sistem Uyarıları</p>
              <p className="text-sm text-gray-500">Önemli sistem bildirimleri</p>
            </div>
            <Toggle checked={settings.systemAlerts} onChange={() => setSettings({ ...settings, systemAlerts: !settings.systemAlerts })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Özet E-postaları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b">
            <div>
              <p className="font-medium text-gray-900">Günlük Özet</p>
              <p className="text-sm text-gray-500">Her gün aktivite özeti al</p>
            </div>
            <Toggle checked={settings.dailySummary} onChange={() => setSettings({ ...settings, dailySummary: !settings.dailySummary })} />
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium text-gray-900">Haftalık Özet</p>
              <p className="text-sm text-gray-500">Her hafta aktivite özeti al</p>
            </div>
            <Toggle checked={settings.weeklySummary} onChange={() => setSettings({ ...settings, weeklySummary: !settings.weeklySummary })} />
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
