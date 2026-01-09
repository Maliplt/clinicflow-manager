'use client';

import { useState, useEffect } from 'react';
import { departmentService } from '@/services';
import { Department, DepartmentCategory } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { 
  Building2, 
  Plus, 
  Search, 
  RefreshCw, 
  Stethoscope, 
  Users, 
  Settings, 
  Wrench,
  Phone,
  Mail,
  MapPin,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

const categoryConfig: Record<DepartmentCategory, { label: string; icon: React.ReactNode; color: string; bgColor: string }> = {
  [DepartmentCategory.Medical]: { 
    label: 'Tıbbi', 
    icon: <Stethoscope className="h-5 w-5" />,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  [DepartmentCategory.Support]: { 
    label: 'Destek', 
    icon: <Users className="h-5 w-5" />,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  [DepartmentCategory.Administrative]: { 
    label: 'İdari', 
    icon: <Settings className="h-5 w-5" />,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  [DepartmentCategory.Technical]: { 
    label: 'Teknik', 
    icon: <Wrench className="h-5 w-5" />,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100'
  },
};

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setIsLoading(true);
      const response = await departmentService.getAll({ limit: 100 });
      setDepartments(response.items);
    } catch (error) {
      console.error('Error fetching departments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSeedDefaults = async () => {
    try {
      setIsSeeding(true);
      await departmentService.seedDefaults();
      await fetchDepartments();
    } catch (error) {
      console.error('Error seeding departments:', error);
    } finally {
      setIsSeeding(false);
    }
  };

  const filteredDepartments = departments.filter((dept) => {
    const matchesSearch = 
      dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || dept.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Group departments by category
  const groupedDepartments = filteredDepartments.reduce((acc, dept) => {
    const category = dept.category || DepartmentCategory.Support;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(dept);
    return acc;
  }, {} as Record<DepartmentCategory, Department[]>);

  const categoryOrder: DepartmentCategory[] = [
    DepartmentCategory.Medical,
    DepartmentCategory.Support,
    DepartmentCategory.Administrative,
    DepartmentCategory.Technical,
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Departmanlar</h1>
          <p className="text-gray-600 mt-1">Hastane departmanlarını yönetin</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="secondary" 
            onClick={handleSeedDefaults}
            disabled={isSeeding}
          >
            <RefreshCw className={`h-4 w-4 ${isSeeding ? 'animate-spin' : ''}`} />
            {isSeeding ? 'Oluşturuluyor...' : 'Varsayılanları Oluştur'}
          </Button>
          <Link href="/employees/departments/new">
            <Button>
              <Plus className="h-4 w-4" />
              Yeni Departman
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Departman ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tüm Kategoriler</option>
              {categoryOrder.map((cat) => (
                <option key={cat} value={cat}>
                  {categoryConfig[cat].label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categoryOrder.map((category) => {
          const config = categoryConfig[category];
          const count = departments.filter(d => d.category === category).length;
          return (
            <Card key={category}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2 rounded-lg ${config.bgColor} ${config.color}`}>
                  {config.icon}
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{config.label}</p>
                  <p className="text-xl font-bold dark:text-white">{count}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Department Table */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : departments.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Building2 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Henüz departman yok</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Varsayılan hastane departmanlarını oluşturmak için butona tıklayın
            </p>
            <Button onClick={handleSeedDefaults} disabled={isSeeding}>
              <RefreshCw className={`h-4 w-4 ${isSeeding ? 'animate-spin' : ''}`} />
              Varsayılanları Oluştur
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Departman
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Kod
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Konum
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      İletişim
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredDepartments.map((dept) => {
                    const config = categoryConfig[dept.category || DepartmentCategory.Support];
                    
                    return (
                      <tr 
                        key={dept._id} 
                        className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                        onClick={() => window.location.href = `/employees/departments/${dept._id}`}
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-1 h-10 rounded-full"
                              style={{ backgroundColor: dept.color || '#3B82F6' }}
                            />
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">{dept.name}</p>
                              {dept.description && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                                  {dept.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm font-mono text-gray-600 dark:text-gray-300">
                            {dept.code}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.color}`}>
                            {config.icon}
                            {config.label}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            {dept.location || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm">
                            {dept.phone && (
                              <p className="text-gray-600 dark:text-gray-300">{dept.phone}</p>
                            )}
                            {dept.email && (
                              <p className="text-gray-500 dark:text-gray-400 text-xs">{dept.email}</p>
                            )}
                            {!dept.phone && !dept.email && (
                              <span className="text-gray-400">-</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <Link href={`/employees/departments/${dept._id}/edit`}>
                            <Button variant="ghost" size="sm">
                              Düzenle
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
