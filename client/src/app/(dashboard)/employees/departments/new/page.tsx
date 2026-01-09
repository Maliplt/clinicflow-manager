'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { departmentService } from '@/services';
import { Department, DepartmentCategory } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { ArrowLeft, Save, Building2, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function NewDepartmentPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    category: DepartmentCategory.Medical,
    parentDepartment: '',
    location: '',
    phone: '',
    email: '',
    color: '#3B82F6',
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getAll({ limit: 100 });
      setDepartments(response.items);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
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
      const submitData = {
        ...formData,
        parentDepartment: formData.parentDepartment || undefined,
      };
      await departmentService.create(submitData);
      router.push('/employees/departments');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Departman eklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const categoryOptions = [
    { value: 'medical', label: 'Tıbbi' },
    { value: 'support', label: 'Destek' },
    { value: 'administrative', label: 'İdari' },
    { value: 'technical', label: 'Teknik' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/employees/departments">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Yeni Departman</h1>
          <p className="text-gray-600 mt-1">Departman bilgilerini girin</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Departman Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Departman Adı *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Örn: Kardiyoloji"
                required
              />
            </div>
            <div>
              <Label htmlFor="code">Departman Kodu *</Label>
              <Input
                id="code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="Örn: KRD"
                required
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="description">Açıklama</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Departman açıklaması..."
              />
            </div>
            <div>
              <Label htmlFor="category">Kategori *</Label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="parentDepartment">Üst Departman</Label>
              <select
                id="parentDepartment"
                name="parentDepartment"
                value={formData.parentDepartment}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Yok (Ana Departman)</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="location">Konum</Label>
              <Input
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Örn: Kat 3, Bina A"
              />
            </div>
            <div>
              <Label htmlFor="phone">Telefon</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Örn: +90 212 XXX XX XX"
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
                placeholder="Örn: kardiyoloji@hastane.com"
              />
            </div>
            <div>
              <Label htmlFor="color">Renk</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  id="color"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                />
                <Input
                  value={formData.color}
                  onChange={handleChange}
                  name="color"
                  className="flex-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Link href="/employees/departments">
            <Button type="button" variant="secondary">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading}>
            <Save className="h-4 w-4" />
            {isLoading ? 'Kaydediliyor...' : 'Departmanı Kaydet'}
          </Button>
        </div>
      </form>
    </div>
  );
}
