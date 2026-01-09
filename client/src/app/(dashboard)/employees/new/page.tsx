'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { employeeService, departmentService } from '@/services';
import { Department, CreateEmployeeData, EmployeePosition, EmploymentType } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { ArrowLeft, Save, User, Building2, Phone, Briefcase, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function NewEmployeePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [formData, setFormData] = useState<CreateEmployeeData>({
    employeeNumber: '',
    firstName: '',
    lastName: '',
    identityNumber: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'male',
    address: '',
    departmentId: '',
    position: EmployeePosition.Other,
    title: '',
    employmentType: EmploymentType.FullTime,
    hireDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchDepartments();
    generateEmployeeNumber();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getAll({ limit: 100 });
      setDepartments(response.items);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const generateEmployeeNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    setFormData(prev => ({ ...prev, employeeNumber: `EMP${year}${random}` }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await employeeService.create(formData);
      router.push('/employees');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Çalışan eklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const positionOptions = [
    { value: 'doctor', label: 'Doktor' },
    { value: 'nurse', label: 'Hemşire' },
    { value: 'dentist', label: 'Diş Hekimi' },
    { value: 'surgeon', label: 'Cerrah' },
    { value: 'specialist', label: 'Uzman' },
    { value: 'intern', label: 'Stajyer' },
    { value: 'resident', label: 'Asistan' },
    { value: 'manager', label: 'Müdür' },
    { value: 'supervisor', label: 'Süpervizör' },
    { value: 'coordinator', label: 'Koordinatör' },
    { value: 'secretary', label: 'Sekreter' },
    { value: 'receptionist', label: 'Resepsiyon' },
    { value: 'it_specialist', label: 'IT Uzmanı' },
    { value: 'technician', label: 'Teknisyen' },
    { value: 'biomedical', label: 'Biyomedikal' },
    { value: 'cleaning', label: 'Temizlik' },
    { value: 'security', label: 'Güvenlik' },
    { value: 'cafeteria', label: 'Kafeterya' },
    { value: 'driver', label: 'Şoför' },
    { value: 'maintenance', label: 'Bakım' },
    { value: 'other', label: 'Diğer' },
  ];

  const employmentOptions = [
    { value: 'full_time', label: 'Tam Zamanlı' },
    { value: 'part_time', label: 'Yarı Zamanlı' },
    { value: 'contract', label: 'Sözleşmeli' },
    { value: 'intern', label: 'Stajyer' },
    { value: 'volunteer', label: 'Gönüllü' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/employees">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Yeni Çalışan</h1>
          <p className="text-gray-600 mt-1">Çalışan bilgilerini girin</p>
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
              <Label htmlFor="employeeNumber">Çalışan No *</Label>
              <Input
                id="employeeNumber"
                name="employeeNumber"
                value={formData.employeeNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="identityNumber">TC Kimlik No *</Label>
              <Input
                id="identityNumber"
                name="identityNumber"
                value={formData.identityNumber}
                onChange={handleChange}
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
                required
              />
            </div>
            <div>
              <Label htmlFor="title">Unvan</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Dr., Prof., vb."
              />
            </div>
            <div>
              <Label htmlFor="gender">Cinsiyet</Label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="male">Erkek</option>
                <option value="female">Kadın</option>
                <option value="other">Diğer</option>
              </select>
            </div>
            <div>
              <Label htmlFor="dateOfBirth">Doğum Tarihi</Label>
              <Input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="address">Adres</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
              />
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
              <Label htmlFor="email">E-posta *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="phone">Telefon *</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* İş Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              İş Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="departmentId">Departman *</Label>
              <select
                id="departmentId"
                name="departmentId"
                value={formData.departmentId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Departman seçin</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="position">Pozisyon *</Label>
              <select
                id="position"
                name="position"
                value={formData.position}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {positionOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="employmentType">Çalışma Şekli</Label>
              <select
                id="employmentType"
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {employmentOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="hireDate">İşe Başlama Tarihi *</Label>
              <Input
                id="hireDate"
                name="hireDate"
                type="date"
                value={formData.hireDate}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="salary">Maaş (TL)</Label>
              <Input
                id="salary"
                name="salary"
                type="number"
                value={formData.salary || ''}
                onChange={handleChange}
                placeholder="25000"
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Link href="/employees">
            <Button type="button" variant="secondary">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading}>
            <Save className="h-4 w-4" />
            {isLoading ? 'Kaydediliyor...' : 'Çalışanı Kaydet'}
          </Button>
        </div>
      </form>
    </div>
  );
}
