'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge } from '@/components/ui';
import { 
  Bell, 
  Mail, 
  MessageSquare, 
  Smartphone, 
  Save,
  CheckCircle,
  AlertCircle,
  Settings,
  Volume2,
  VolumeX
} from 'lucide-react';

interface NotificationSetting {
  id: string;
  label: string;
  description: string;
  email: boolean;
  push: boolean;
  sms: boolean;
}

export default function AdminNotificationsPage() {
  const [settings, setSettings] = useState<NotificationSetting[]>([
    {
      id: 'new_patient',
      label: 'Yeni Hasta Kaydı',
      description: 'Sisteme yeni hasta kaydedildiğinde bildirim gönder',
      email: true,
      push: true,
      sms: false,
    },
    {
      id: 'appointment_reminder',
      label: 'Randevu Hatırlatması',
      description: 'Randevu öncesi hatırlatma bildirimi',
      email: true,
      push: true,
      sms: true,
    },
    {
      id: 'task_assigned',
      label: 'Görev Atandı',
      description: 'Yeni görev atandığında bildirim gönder',
      email: true,
      push: true,
      sms: false,
    },
    {
      id: 'task_completed',
      label: 'Görev Tamamlandı',
      description: 'Görev tamamlandığında bildirim gönder',
      email: false,
      push: true,
      sms: false,
    },
    {
      id: 'workflow_update',
      label: 'İş Akışı Güncellemesi',
      description: 'Hasta iş akışı durumu değiştiğinde bildirim',
      email: true,
      push: true,
      sms: false,
    },
    {
      id: 'flight_arrival',
      label: 'Uçuş Varışı',
      description: 'Hasta uçuşu yaklaştığında bildirim',
      email: true,
      push: true,
      sms: true,
    },
    {
      id: 'system_alert',
      label: 'Sistem Uyarıları',
      description: 'Kritik sistem olayları hakkında bildirim',
      email: true,
      push: true,
      sms: false,
    },
    {
      id: 'daily_summary',
      label: 'Günlük Özet',
      description: 'Günlük aktivite özeti e-postası',
      email: true,
      push: false,
      sms: false,
    },
  ]);

  const [emailConfig, setEmailConfig] = useState({
    smtpHost: 'smtp.gmail.com',
    smtpPort: '587',
    smtpUser: '',
    smtpPassword: '',
    senderEmail: 'noreply@clinicflow.com',
    senderName: 'ClinicFlow',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const toggleSetting = (id: string, channel: 'email' | 'push' | 'sms') => {
    setSettings(prev => prev.map(setting => 
      setting.id === id 
        ? { ...setting, [channel]: !setting[channel] }
        : setting
    ));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    
    try {
      // API call would go here
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessage({ type: 'success', text: 'Bildirim ayarları başarıyla kaydedildi!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Ayarlar kaydedilirken bir hata oluştu.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Bell className="h-7 w-7 text-pink-600" />
          Bildirim Ayarları
        </h1>
        <p className="text-gray-600 mt-1">E-posta, push ve SMS bildirim tercihlerini yapılandırın</p>
      </div>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          {message.text}
        </div>
      )}

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5" />
            Bildirim Tercihleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Bildirim Türü</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">
                    <div className="flex items-center justify-center gap-1">
                      <Mail className="h-4 w-4" />
                      E-posta
                    </div>
                  </th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">
                    <div className="flex items-center justify-center gap-1">
                      <Bell className="h-4 w-4" />
                      Push
                    </div>
                  </th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">
                    <div className="flex items-center justify-center gap-1">
                      <Smartphone className="h-4 w-4" />
                      SMS
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {settings.map((setting) => (
                  <tr key={setting.id} className="border-b hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <p className="font-medium text-gray-900">{setting.label}</p>
                      <p className="text-sm text-gray-500">{setting.description}</p>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => toggleSetting(setting.id, 'email')}
                        className={`w-10 h-6 rounded-full transition-colors ${
                          setting.email ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span className={`block w-4 h-4 bg-white rounded-full shadow transform transition-transform ${
                          setting.email ? 'translate-x-5' : 'translate-x-1'
                        }`} />
                      </button>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => toggleSetting(setting.id, 'push')}
                        className={`w-10 h-6 rounded-full transition-colors ${
                          setting.push ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span className={`block w-4 h-4 bg-white rounded-full shadow transform transition-transform ${
                          setting.push ? 'translate-x-5' : 'translate-x-1'
                        }`} />
                      </button>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => toggleSetting(setting.id, 'sms')}
                        className={`w-10 h-6 rounded-full transition-colors ${
                          setting.sms ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span className={`block w-4 h-4 bg-white rounded-full shadow transform transition-transform ${
                          setting.sms ? 'translate-x-5' : 'translate-x-1'
                        }`} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Email Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            E-posta Sunucu Ayarları
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="SMTP Sunucusu"
              value={emailConfig.smtpHost}
              onChange={(e) => setEmailConfig({ ...emailConfig, smtpHost: e.target.value })}
              placeholder="smtp.example.com"
            />
            <Input
              label="SMTP Port"
              value={emailConfig.smtpPort}
              onChange={(e) => setEmailConfig({ ...emailConfig, smtpPort: e.target.value })}
              placeholder="587"
            />
            <Input
              label="SMTP Kullanıcı Adı"
              value={emailConfig.smtpUser}
              onChange={(e) => setEmailConfig({ ...emailConfig, smtpUser: e.target.value })}
              placeholder="user@example.com"
            />
            <Input
              label="SMTP Şifre"
              type="password"
              value={emailConfig.smtpPassword}
              onChange={(e) => setEmailConfig({ ...emailConfig, smtpPassword: e.target.value })}
              placeholder="••••••••"
            />
            <Input
              label="Gönderen E-posta"
              value={emailConfig.senderEmail}
              onChange={(e) => setEmailConfig({ ...emailConfig, senderEmail: e.target.value })}
              placeholder="noreply@clinicflow.com"
            />
            <Input
              label="Gönderen Adı"
              value={emailConfig.senderName}
              onChange={(e) => setEmailConfig({ ...emailConfig, senderName: e.target.value })}
              placeholder="ClinicFlow"
            />
          </div>
          <div className="flex justify-between items-center pt-4 border-t">
            <Button variant="outline">
              Test E-postası Gönder
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4" />
          {isSaving ? 'Kaydediliyor...' : 'Ayarları Kaydet'}
        </Button>
      </div>
    </div>
  );
}
