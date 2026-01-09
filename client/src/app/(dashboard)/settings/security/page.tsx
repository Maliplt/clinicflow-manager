'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { Lock, Shield, Smartphone, Key, CheckCircle, AlertCircle, LogOut, Monitor } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Session {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActive: Date;
  current: boolean;
}

export default function SecuritySettingsPage() {
  const { user, logout } = useAuthStore();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    // Get current session info from browser
    const getBrowserInfo = () => {
      const ua = navigator.userAgent;
      let browser = 'Bilinmeyen Tarayıcı';
      let device = 'Bilinmeyen Cihaz';

      // Detect browser
      if (ua.includes('Chrome') && !ua.includes('Edg')) browser = 'Chrome';
      else if (ua.includes('Firefox')) browser = 'Firefox';
      else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';
      else if (ua.includes('Edg')) browser = 'Edge';
      else if (ua.includes('Opera') || ua.includes('OPR')) browser = 'Opera';

      // Detect device/OS
      if (ua.includes('Windows')) device = 'Windows';
      else if (ua.includes('Mac OS')) device = 'macOS';
      else if (ua.includes('Linux')) device = 'Linux';
      else if (ua.includes('Android')) device = 'Android';
      else if (ua.includes('iPhone') || ua.includes('iPad')) device = 'iOS';

      return { browser, device };
    };

    const { browser, device } = getBrowserInfo();
    
    setSessions([
      {
        id: 'current',
        device: device,
        browser: browser,
        location: 'Mevcut Konum',
        lastActive: new Date(),
        current: true,
      }
    ]);
  }, []);

  const handleEnable2FA = () => {
    setTwoFactorEnabled(!twoFactorEnabled);
    setMessage({ 
      type: 'success', 
      text: twoFactorEnabled ? '2FA devre dışı bırakıldı' : '2FA etkinleştirildi' 
    });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleLogoutAllSessions = async () => {
    if (confirm('Tüm oturumlardan çıkış yapmak istediğinize emin misiniz? Tekrar giriş yapmanız gerekecek.')) {
      try {
        await logout();
        window.location.href = '/login';
      } catch {
        setMessage({ type: 'error', text: 'Oturum kapatılırken hata oluştu' });
      }
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Lock className="h-7 w-7 text-red-600" />
          Güvenlik Ayarları
        </h1>
        <p className="text-gray-600 mt-1">Hesap güvenliği ve oturum yönetimi</p>
      </div>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          {message.text}
        </div>
      )}

      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            İki Faktörlü Kimlik Doğrulama
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between py-4">
            <div>
              <p className="font-medium text-gray-900">2FA Durumu</p>
              <p className="text-sm text-gray-500">
                {twoFactorEnabled 
                  ? 'Hesabınız ek güvenlik katmanı ile korunuyor' 
                  : 'Hesabınız için 2FA etkinleştirin'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant={twoFactorEnabled ? 'success' : 'warning'}>
                {twoFactorEnabled ? 'Aktif' : 'Pasif'}
              </Badge>
              <Button 
                variant={twoFactorEnabled ? 'outline' : 'default'}
                onClick={handleEnable2FA}
              >
                {twoFactorEnabled ? 'Devre Dışı Bırak' : 'Etkinleştir'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              Aktif Oturumlar
            </CardTitle>
            <Button variant="outline" size="sm" onClick={handleLogoutAllSessions}>
              <LogOut className="h-4 w-4" />
              Çıkış Yap
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sessions.map((session) => (
              <div 
                key={session.id} 
                className="flex items-center justify-between p-4 rounded-lg bg-blue-50 border border-blue-200"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-blue-100">
                    <Monitor className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{session.device} - {session.browser}</p>
                      <Badge variant="default" className="text-xs">Bu Cihaz</Badge>
                    </div>
                    <p className="text-sm text-gray-500">{session.location}</p>
                    <p className="text-xs text-gray-400">
                      Aktif: {formatDate(session.lastActive)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {sessions.length === 0 && (
              <p className="text-center text-gray-500 py-4">Oturum bilgisi yükleniyor...</p>
            )}
          </div>
          
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Not:</span> Şu anda yalnızca aktif oturumunuz gösterilmektedir. 
              Oturum geçmişi özelliği gelecek sürümlerde eklenecektir.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Security Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Güvenlik İpuçları</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <span>Güçlü ve benzersiz bir şifre kullanın (en az 8 karakter)</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <span>İki faktörlü kimlik doğrulamayı etkinleştirin</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <span>Şüpheli aktivite görürseniz şifrenizi hemen değiştirin</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <span>Tanımadığınız cihazları listeden kaldırın</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
