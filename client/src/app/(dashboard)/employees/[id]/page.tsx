'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { employeeService } from '@/services';
import { Employee } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  Building2, 
  Calendar, 
  Edit, 
  Trash2,
  UserCog,
  User,
  Briefcase,
  MapPin,
  CreditCard
} from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, startImpersonate } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (params.id) {
      fetchEmployee(params.id as string);
    }
  }, [params.id]);

  const fetchEmployee = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await employeeService.getById(id);
      setEmployee(data);
    } catch (err: any) {
      console.error('Error fetching employee:', err);
      setError(err.response?.data?.message || 'Çalışan bulunamadı');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!employee) return;
    if (confirm(`${employee.firstName} ${employee.lastName} adlı çalışanı silmek istediğinize emin misiniz?`)) {
      try {
        await employeeService.terminate(employee._id);
        router.push('/employees');
      } catch (err) {
        console.error('Error deleting employee:', err);
        alert('Çalışan silinirken bir hata oluştu.');
      }
    }
  };

  const handleImpersonate = async () => {
    if (!employee?.userId) return;
    if (confirm('Bu kullanıcı olarak oturum açmak istediğinize emin misiniz?')) {
      try {
        await startImpersonate(employee.userId as string);
        window.location.href = '/dashboard';
      } catch (error) {
        console.error('Impersonate error:', error);
        alert('Oturum açılırken bir hata oluştu.');
      }
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      on_leave: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      terminated: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    };
    const labels: Record<string, string> = {
      active: 'Aktif',
      on_leave: 'İzinde',
      suspended: 'Askıda',
      terminated: 'Ayrılmış',
    };
    return <Badge className={styles[status] || styles.active}>{labels[status] || status}</Badge>;
  };

  const getPositionLabel = (position: string) => {
    const labels: Record<string, string> = {
      doctor: 'Doktor',
      nurse: 'Hemşire',
      dentist: 'Diş Hekimi',
      surgeon: 'Cerrah',
      specialist: 'Uzman',
      intern: 'Stajyer',
      resident: 'Asistan',
      manager: 'Müdür',
      supervisor: 'Süpervizör',
      coordinator: 'Koordinatör',
      secretary: 'Sekreter',
      receptionist: 'Resepsiyon',
      it_specialist: 'IT Uzmanı',
      technician: 'Teknisyen',
      biomedical: 'Biyomedikal',
      cleaning: 'Temizlik',
      security: 'Güvenlik',
      cafeteria: 'Kafeterya',
      driver: 'Şoför',
      maintenance: 'Bakım',
      other: 'Diğer',
    };
    return labels[position] || position;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="space-y-6">
        <Link href="/employees" className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Çalışanlara Dön
        </Link>
        <Card>
          <CardContent className="p-12 text-center">
            <User className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {error || 'Çalışan bulunamadı'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Bu ID ile eşleşen bir çalışan kaydı bulunamadı.
            </p>
            <Link href="/employees">
              <Button>Çalışan Listesine Dön</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const department = typeof employee.departmentId === 'object' ? employee.departmentId : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/employees" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          </Link>
          <div className="flex items-center gap-4">
            <div 
              className="flex items-center justify-center h-16 w-16 rounded-full text-white font-bold text-xl"
              style={{ backgroundColor: department?.color || '#3B82F6' }}
            >
              {employee.firstName?.[0]}{employee.lastName?.[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {employee.title && `${employee.title} `}
                {employee.firstName} {employee.lastName}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {employee.employeeNumber} • {getPositionLabel(employee.position)}
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {isAdmin && employee.userId && (
            <Button variant="outline" onClick={handleImpersonate} className="text-amber-600 border-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20">
              <UserCog className="h-4 w-4" />
              Oturum Aç
            </Button>
          )}
          <Link href={`/employees/${employee._id}/edit`}>
            <Button variant="outline">
              <Edit className="h-4 w-4" />
              Düzenle
            </Button>
          </Link>
          {isAdmin && (
            <Button variant="outline" className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
              Sil
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Kişisel Bilgiler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">E-posta</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{employee.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Telefon</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{employee.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <Building2 className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Departman</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{department?.name || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <Briefcase className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Pozisyon</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{getPositionLabel(employee.position)}</p>
                  </div>
                </div>
                {employee.identityNumber && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <CreditCard className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">TC Kimlik No</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{employee.identityNumber}</p>
                    </div>
                  </div>
                )}
                {employee.address && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Adres</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{employee.address}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>İş Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">İşe Başlama Tarihi</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {employee.hireDate ? new Date(employee.hireDate).toLocaleDateString('tr-TR') : '-'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <User className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Durum</p>
                    <div className="mt-1">{getStatusBadge(employee.status)}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Hızlı İşlemler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {isAdmin && employee.userId && (
                <Button variant="outline" className="w-full justify-start" onClick={handleImpersonate}>
                  <UserCog className="h-4 w-4 mr-2" />
                  Olarak Oturum Aç
                </Button>
              )}
              <Link href={`/employees/${employee._id}/edit`} className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Edit className="h-4 w-4 mr-2" />
                  Düzenle
                </Button>
              </Link>
              <Link href={`/tasks?assigneeId=${employee._id}`} className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Briefcase className="h-4 w-4 mr-2" />
                  Görevleri Görüntüle
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
