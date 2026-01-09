'use client';

import { useState } from 'react';
import { useAuthStore } from '@/stores';
import { userService } from '@/services';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Avatar } from '@/components/ui';
import { getRoleDisplayName, formatDate } from '@/lib/utils';
import { User, Mail, Shield, Calendar, Save, Camera, AlertCircle, CheckCircle } from 'lucide-react';

export default function AccountSettingsPage() {
  const { user, setUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleSaveProfile = async () => {
    if (!user?._id) return;
    
    setIsSaving(true);
    setMessage(null);
    
    try {
      const updatedUser = await userService.update(user._id, {
        fullName: formData.fullName,
      });
      setUser({ ...user, ...updatedUser });
      setMessage({ type: 'success', text: 'Profil başarıyla güncellendi!' });
      setIsEditing(false);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Profil güncellenirken bir hata oluştu.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!user?._id) return;
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'Yeni şifreler eşleşmiyor!' });
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Şifre en az 6 karakter olmalıdır!' });
      return;
    }
    
    setIsSaving(true);
    setMessage(null);
    
    try {
      await userService.updatePassword(user._id, {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setMessage({ type: 'success', text: 'Şifre başarıyla değiştirildi!' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Şifre değiştirilirken bir hata oluştu.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Hesap Ayarları</h1>
        <p className="text-gray-600 mt-1">Hesap bilgilerinizi görüntüleyin ve güncelleyin</p>
      </div>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          {message.text}
        </div>
      )}

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profil Bilgileri
            </CardTitle>
            {!isEditing && (
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                Düzenle
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar name={user?.fullName} size="xl" />
              <button className="absolute bottom-0 right-0 p-1 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors">
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">{user?.fullName}</h3>
              <Badge variant="primary" className="mt-1">
                {user?.role ? getRoleDisplayName(user.role) : ''}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Ad Soyad"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              disabled={!isEditing}
            />
            <div className="space-y-1.5">
              <Input
                label="Email"
                value={formData.email}
                disabled
              />
              <p className="text-xs text-gray-500">Email adresi değiştirilemez</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="h-4 w-4" />
              <span>Rol:</span>
              <span className="font-medium">{user?.role ? getRoleDisplayName(user.role) : ''}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>Kayıt Tarihi:</span>
              <span className="font-medium">{user?.createdAt ? formatDate(user.createdAt) : '-'}</span>
            </div>
          </div>

          {isEditing && (
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => {
                setIsEditing(false);
                setFormData({ fullName: user?.fullName || '', email: user?.email || '' });
              }}>
                İptal
              </Button>
              <Button onClick={handleSaveProfile} disabled={isSaving}>
                <Save className="h-4 w-4" />
                {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Password Change */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Şifre Değiştir
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            type="password"
            label="Mevcut Şifre"
            placeholder="••••••••"
            value={passwordData.currentPassword}
            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
          />
          <Input
            type="password"
            label="Yeni Şifre"
            placeholder="••••••••"
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
          />
          <Input
            type="password"
            label="Yeni Şifre (Tekrar)"
            placeholder="••••••••"
            value={passwordData.confirmPassword}
            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
          />
          <Button 
            onClick={handleChangePassword} 
            disabled={isSaving || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
          >
            <Save className="h-4 w-4" />
            {isSaving ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
          </Button>
        </CardContent>
      </Card>

      {/* Session Info */}
      <Card>
        <CardHeader>
          <CardTitle>Oturum Bilgileri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Email</span>
              <span className="font-medium">{user?.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Hesap Durumu</span>
              <Badge variant={user?.isActive ? 'success' : 'danger'}>
                {user?.isActive ? 'Aktif' : 'Pasif'}
              </Badge>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Son Güncelleme</span>
              <span className="font-medium">{user?.updatedAt ? formatDate(user.updatedAt) : '-'}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
