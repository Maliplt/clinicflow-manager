'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { patientService } from '@/services';
import { Gender, BloodType, CreatePatientData } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { ArrowLeft, Save, User, Phone, Mail, MapPin, Heart, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function NewPatientPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<CreatePatientData>({
    identityNumber: '',
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: Gender.Male,
    phone: '',
    email: '',
    address: '',
    bloodType: undefined,
    allergies: [],
    chronicDiseases: [],
    notes: '',
  });

  const [allergiesInput, setAllergiesInput] = useState('');
  const [chronicInput, setChronicInput] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const data: CreatePatientData = {
        ...formData,
        allergies: allergiesInput ? allergiesInput.split(',').map(s => s.trim()).filter(Boolean) : [],
        chronicDiseases: chronicInput ? chronicInput.split(',').map(s => s.trim()).filter(Boolean) : [],
      };

      await patientService.create(data);
      router.push('/patients');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Hasta eklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/patients">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Yeni Hasta</h1>
          <p className="text-gray-600 mt-1">Hasta bilgilerini girin</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Kişisel Bilgiler */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Kişisel Bilgiler
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="identityNumber">TC Kimlik No *</Label>
              <Input
                id="identityNumber"
                name="identityNumber"
                value={formData.identityNumber}
                onChange={handleChange}
                placeholder="11111111111"
                maxLength={11}
                required
              />
            </div>
            <div>
              <Label htmlFor="firstName">Ad *</Label>
              <Input
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Adı"
                required
              />
            </div>
            <div>
              <Label htmlFor="lastName">Soyad *</Label>
              <Input
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Soyadı"
                required
              />
            </div>
            <div>
              <Label htmlFor="dateOfBirth">Doğum Tarihi *</Label>
              <Input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="gender">Cinsiyet *</Label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="male">Erkek</option>
                <option value="female">Kadın</option>
                <option value="other">Diğer</option>
              </select>
            </div>
            <div>
              <Label htmlFor="bloodType">Kan Grubu</Label>
              <select
                id="bloodType"
                name="bloodType"
                value={formData.bloodType || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seçiniz</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* İletişim Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              İletişim Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Telefon *</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="05XX XXX XX XX"
                required
              />
            </div>
            <div>
              <Label htmlFor="email">E-posta</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="ornek@email.com"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="address">Adres</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Açık adres"
              />
            </div>
          </CardContent>
        </Card>

        {/* Sağlık Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Sağlık Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="allergies">Alerjiler</Label>
              <Input
                id="allergies"
                value={allergiesInput}
                onChange={(e) => setAllergiesInput(e.target.value)}
                placeholder="Penisilin, Fıstık (virgülle ayırın)"
              />
              <p className="text-xs text-gray-500 mt-1">Virgülle ayırarak birden fazla alerji ekleyebilirsiniz</p>
            </div>
            <div>
              <Label htmlFor="chronicDiseases">Kronik Hastalıklar</Label>
              <Input
                id="chronicDiseases"
                value={chronicInput}
                onChange={(e) => setChronicInput(e.target.value)}
                placeholder="Diyabet, Hipertansiyon (virgülle ayırın)"
              />
              <p className="text-xs text-gray-500 mt-1">Virgülle ayırarak birden fazla hastalık ekleyebilirsiniz</p>
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="notes">Notlar</Label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Hasta hakkında ek notlar..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Link href="/patients">
            <Button type="button" variant="secondary">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading}>
            <Save className="h-4 w-4" />
            {isLoading ? 'Kaydediliyor...' : 'Hastayı Kaydet'}
          </Button>
        </div>
      </form>
    </div>
  );
}
