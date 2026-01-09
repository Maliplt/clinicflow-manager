'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { departmentService } from '@/services/department.service';
import { userService } from '@/services/user.service';
import { Department, User, DepartmentCategory } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Badge } from '@/components/ui';
import { 
  ArrowLeft, 
  Save, 
  Building2,
  Loader2,
  Users,
  Mail,
  Phone,
  Trash2
} from 'lucide-react';
import Link from 'next/link';
import { getRoleDisplayName } from '@/lib/utils';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function DepartmentDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const isNew = resolvedParams.id === 'new';
  
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [members, setMembers] = useState<User[]>([]);
  
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    code: string;
    color: string;
    category: DepartmentCategory;
    isActive: boolean;
  }>({
    name: '',
    description: '',
    code: '',
    color: '#3B82F6',
    category: DepartmentCategory.Medical,
    isActive: true,
  });

  useEffect(() => {
    if (!isNew) {
      fetchDepartment();
      fetchMembers();
    }
  }, [resolvedParams.id]);

  const fetchDepartment = async () => {
    try {
      const dept = await departmentService.getById(resolvedParams.id);
      setFormData({
        name: dept.name || '',
        description: dept.description || '',
        code: dept.code || '',
        color: dept.color || '#3B82F6',
        category: dept.category || DepartmentCategory.Medical,
        isActive: dept.isActive ?? true,
      });
    } catch (error) {
      console.error('Error fetching department:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await userService.getAll({ departmentId: resolvedParams.id, limit: 100 });
      setMembers(response.items);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (isNew) {
        await departmentService.create(formData);
      } else {
        await departmentService.update(resolvedParams.id, formData);
      }
      router.push('/employees/departments');
    } catch (error) {
      console.error('Error saving department:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Bu departmanı silmek istediğinize emin misiniz?')) return;
    
    try {
      await departmentService.delete(resolvedParams.id);
      router.push('/employees/departments');
    } catch (error) {
      console.error('Error deleting department:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/employees/departments">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <Building2 className="h-7 w-7 text-blue-600" />
              {isNew ? 'Yeni Departman' : 'Departman Düzenle'}
            </h1>
            <p className="text-gray-600 mt-1">
              {isNew ? 'Yeni bir departman oluşturun' : 'Departman bilgilerini güncelleyin'}
            </p>
          </div>
        </div>
        {!isNew && (
          <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
            Sil
          </Button>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Departman Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Departman Adı *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Örn: Kardiyoloji"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Departman Kodu</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="Örn: KARD"
                  maxLength={10}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Açıklama</Label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                  placeholder="Departman hakkında kısa bir açıklama..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="color">Renk</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    id="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-12 h-10 rounded border cursor-pointer"
                  />
                  <Input
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="#3B82F6"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Aktif Departman</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Members */}
        {!isNew && members.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Departman Üyeleri ({members.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {members.map((member) => (
                  <div key={member._id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-blue-600 font-medium text-sm">
                          {member.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{member.fullName}</p>
                        <p className="text-sm text-gray-500">{member.email}</p>
                      </div>
                    </div>
                    <Badge className="bg-gray-100 text-gray-700">
                      {getRoleDisplayName(member.role)}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit */}
        <div className="flex justify-end gap-3 mt-6">
          <Link href="/employees/departments">
            <Button variant="outline" type="button">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Kaydediliyor...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Kaydet
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
