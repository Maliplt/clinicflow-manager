'use client';

import { useEffect, useState, useRef } from 'react';
import { employeeService, departmentService } from '@/services';
import { Employee, Department, PaginatedResponse, EmployeeStatus, EmployeePosition } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Badge } from '@/components/ui';
import { Plus, Search, Users, Building2, Phone, Mail, Filter, ChevronDown, UserCog, MoreVertical, Eye, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';

export default function EmployeesPage() {
  const router = useRouter();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [meta, setMeta] = useState<PaginatedResponse<Employee>['meta'] | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, startImpersonate } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleImpersonate = async (e: React.MouseEvent, userId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setOpenDropdownId(null);
    if (confirm('Bu kullanıcı olarak oturum açmak istediğinize emin misiniz?')) {
      try {
        await startImpersonate(userId);
        window.location.href = '/dashboard';
      } catch (error) {
        console.error('Impersonate error:', error);
        alert('Oturum açılırken bir hata oluştu.');
      }
    }
  };

  const handleDelete = async (e: React.MouseEvent, employee: Employee) => {
    e.preventDefault();
    e.stopPropagation();
    setOpenDropdownId(null);
    if (confirm(`${employee.firstName} ${employee.lastName} adlı çalışanı silmek istediğinize emin misiniz?`)) {
      try {
        await employeeService.terminate(employee._id);
        fetchEmployees();
      } catch (error) {
        console.error('Delete error:', error);
        alert('Çalışan silinirken bir hata oluştu.');
      }
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
  }, [selectedDepartment, selectedPosition]);

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getAll({ limit: 100 });
      setDepartments(response.items);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const fetchEmployees = async (search?: string) => {
    setIsLoading(true);
    try {
      const params: any = { limit: 20 };
      if (search) params.search = search;
      if (selectedDepartment) params.departmentId = selectedDepartment;
      if (selectedPosition) params.position = selectedPosition;

      const response = await employeeService.getAll(params);
      setEmployees(response.items);
      setMeta(response.meta);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEmployees(searchQuery);
  };

  const getStatusBadge = (status: EmployeeStatus) => {
    const styles: Record<string, string> = {
      active: 'bg-green-100 text-green-800',
      on_leave: 'bg-yellow-100 text-yellow-800',
      suspended: 'bg-red-100 text-red-800',
      terminated: 'bg-gray-100 text-gray-800',
    };
    const labels: Record<string, string> = {
      active: 'Aktif',
      on_leave: 'İzinde',
      suspended: 'Askıda',
      terminated: 'Ayrılmış',
    };
    return <Badge className={styles[status]}>{labels[status]}</Badge>;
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

  const positionOptions = [
    { value: '', label: 'Tüm Pozisyonlar' },
    { value: 'doctor', label: 'Doktor' },
    { value: 'nurse', label: 'Hemşire' },
    { value: 'dentist', label: 'Diş Hekimi' },
    { value: 'secretary', label: 'Sekreter' },
    { value: 'it_specialist', label: 'IT Uzmanı' },
    { value: 'cleaning', label: 'Temizlik' },
    { value: 'security', label: 'Güvenlik' },
    { value: 'cafeteria', label: 'Kafeterya' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Çalışanlar</h1>
          <p className="text-gray-600 mt-1">
            Toplam {meta?.totalItems ?? 0} çalışan
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/employees/departments">
            <Button variant="secondary">
              <Building2 className="h-4 w-4" />
              Departmanlar
            </Button>
          </Link>
          <Link href="/employees/new">
            <Button>
              <Plus className="h-4 w-4" />
              Yeni Çalışan
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="İsim, çalışan no veya email ile ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit" variant="secondary">
              Ara
            </Button>
          </form>

          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Filtrele:</span>
            </div>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tüm Departmanlar</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
            <select
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
            >
              {positionOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Employees Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Çalışan
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Departman
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Pozisyon
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    İletişim
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Durum
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                        </div>
                      </td>
                      <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div></td>
                      <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div></td>
                      <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div></td>
                      <td className="px-4 py-4"><div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-16"></div></td>
                      <td className="px-4 py-4"><div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-10 ml-auto"></div></td>
                    </tr>
                  ))
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <Users className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Çalışan bulunamadı
                      </h3>
                      <p className="text-gray-500 mb-4">
                        {searchQuery || selectedDepartment || selectedPosition
                          ? 'Arama kriterlerine uygun çalışan bulunamadı.'
                          : 'Henüz çalışan kaydı bulunmuyor.'}
                      </p>
                      <Link href="/employees/new">
                        <Button>
                          <Plus className="h-4 w-4" />
                          İlk Çalışanı Ekle
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ) : (
                  employees.map((employee) => {
                    const department = typeof employee.departmentId === 'object' ? employee.departmentId : null;

                    return (
                      <tr 
                        key={employee._id} 
                        className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                        onClick={() => window.location.href = `/employees/${employee._id}`}
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div 
                              className="flex items-center justify-center h-10 w-10 rounded-full text-white font-medium text-sm"
                              style={{ backgroundColor: department?.color || '#3B82F6' }}
                            >
                              {employee.firstName?.[0]}{employee.lastName?.[0]}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {employee.title && `${employee.title} `}
                                {employee.firstName} {employee.lastName}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {employee.employeeNumber}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-900 dark:text-white">
                            {department?.name || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            {getPositionLabel(employee.position)}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm">
                            <p className="text-gray-900 dark:text-white">{employee.email}</p>
                            <p className="text-gray-500 dark:text-gray-400">{employee.phone}</p>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          {getStatusBadge(employee.status)}
                        </td>
                        <td className="px-4 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="relative inline-block" ref={openDropdownId === employee._id ? dropdownRef : null}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="p-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenDropdownId(openDropdownId === employee._id ? null : employee._id);
                              }}
                            >
                              <MoreVertical className="h-5 w-5 text-gray-500" />
                            </Button>
                            
                            {openDropdownId === employee._id && (
                              <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                                {isAdmin && employee.userId && (
                                  <button
                                    onClick={(e) => handleImpersonate(e, employee.userId as string)}
                                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                                  >
                                    <UserCog className="h-4 w-4" />
                                    Oturum Aç
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenDropdownId(null);
                                    router.push(`/employees/${employee._id}`);
                                  }}
                                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                  <Eye className="h-4 w-4" />
                                  Görüntüle
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenDropdownId(null);
                                    router.push(`/employees/${employee._id}/edit`);
                                  }}
                                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                  <Edit className="h-4 w-4" />
                                  Düzenle
                                </button>
                                {isAdmin && (
                                  <button
                                    onClick={(e) => handleDelete(e, employee)}
                                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    Sil
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
