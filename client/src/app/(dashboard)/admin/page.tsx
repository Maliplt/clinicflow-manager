'use client';

import { useState, useEffect } from 'react';
import { workflowService, departmentService } from '@/services';
import api from '@/lib/api';
import { Workflow } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { 
  Shield, 
  GitBranch, 
  Building2, 
  Users, 
  Settings, 
  Plus,
  RefreshCw,
  Trash2,
  Edit,
  ChevronRight,
  Activity,
  Database,
  FileText,
  Bell,
  Lock,
  Globe
} from 'lucide-react';
import Link from 'next/link';

export default function AdminPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeedingWorkflows, setIsSeedingWorkflows] = useState(false);
  const [isSeedingDepartments, setIsSeedingDepartments] = useState(false);
  const [isSeedingAll, setIsSeedingAll] = useState(false);

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      setIsLoading(true);
      const response = await workflowService.getAll({ limit: 50 });
      setWorkflows(response.items);
    } catch (error) {
      console.error('Error fetching workflows:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSeedWorkflows = async () => {
    try {
      setIsSeedingWorkflows(true);
      await workflowService.seedDefaults();
      await fetchWorkflows();
    } catch (error) {
      console.error('Error seeding workflows:', error);
    } finally {
      setIsSeedingWorkflows(false);
    }
  };

  const handleSeedDepartments = async () => {
    try {
      setIsSeedingDepartments(true);
      await departmentService.seedDefaults();
    } catch (error) {
      console.error('Error seeding departments:', error);
    } finally {
      setIsSeedingDepartments(false);
    }
  };

  const handleSeedAll = async () => {
    if (!confirm('Bu işlem veritabanına test verileri ekleyecektir. Devam etmek istiyor musunuz?')) return;
    
    try {
      setIsSeedingAll(true);
      await api.post('/api/seed');
      alert('Test verileri başarıyla oluşturuldu!');
      window.location.reload();
    } catch (error) {
      console.error('Error seeding all data:', error);
      alert('Veri oluşturulurken bir hata oluştu.');
    } finally {
      setIsSeedingAll(false);
    }
  };

  const adminSections = [
    {
      title: 'İş Akışı Şablonları',
      description: 'Hasta akış şablonlarını yönetin',
      icon: <GitBranch className="h-6 w-6" />,
      href: '/workflows/templates',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Departman Yönetimi',
      description: 'Departmanları ve birimleri düzenleyin',
      icon: <Building2 className="h-6 w-6" />,
      href: '/employees/departments',
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Kullanıcı Yönetimi',
      description: 'Kullanıcıları ve rollerini yönetin',
      icon: <Users className="h-6 w-6" />,
      href: '/admin/users',
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Aktivite Logları',
      description: 'Sistem işlemlerini ve kullanıcı aktivitelerini görüntüleyin',
      icon: <Activity className="h-6 w-6" />,
      href: '/admin/logs',
      color: 'bg-amber-100 text-amber-600',
    },
    {
      title: 'Bildirim Ayarları',
      description: 'E-posta ve push bildirim ayarlarını yapılandırın',
      icon: <Bell className="h-6 w-6" />,
      href: '/admin/notifications',
      color: 'bg-pink-100 text-pink-600',
    },
    {
      title: 'Sistem Ayarları',
      description: 'Genel sistem ayarlarını yapılandırın',
      icon: <Settings className="h-6 w-6" />,
      href: '/settings',
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Shield className="h-7 w-7 text-blue-600" />
          Admin Paneli
        </h1>
        <p className="text-gray-600 mt-1">Sistem yönetimi ve yapılandırma</p>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Hızlı İşlemler & Test Verileri
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button 
            onClick={handleSeedAll} 
            disabled={isSeedingAll}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <Database className={`h-4 w-4 ${isSeedingAll ? 'animate-spin' : ''}`} />
            Tüm Test Verilerini Oluştur
          </Button>
          <Button 
            onClick={handleSeedWorkflows} 
            disabled={isSeedingWorkflows}
            variant="secondary"
          >
            <RefreshCw className={`h-4 w-4 ${isSeedingWorkflows ? 'animate-spin' : ''}`} />
            Varsayılan İş Akışları
          </Button>
          <Button 
            onClick={handleSeedDepartments} 
            disabled={isSeedingDepartments}
            variant="secondary"
          >
            <RefreshCw className={`h-4 w-4 ${isSeedingDepartments ? 'animate-spin' : ''}`} />
            Varsayılan Departmanlar
          </Button>
        </CardContent>
      </Card>

      {/* Admin Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {adminSections.map((section) => (
          <Link key={section.title} href={section.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 flex items-start gap-4">
                <div className={`p-3 rounded-lg ${section.color}`}>
                  {section.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{section.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{section.description}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Workflow Templates */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            İş Akışı Şablonları
          </CardTitle>
          <Link href="/workflows/templates/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Yeni Şablon
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : workflows.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>Henüz iş akışı şablonu yok</p>
              <Button 
                onClick={handleSeedWorkflows} 
                disabled={isSeedingWorkflows}
                className="mt-4"
              >
                Varsayılan Şablonları Oluştur
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {workflows.map((wf) => (
                <div 
                  key={wf._id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: wf.color || '#3B82F6' }}
                    />
                    <div>
                      <p className="font-medium">{wf.name}</p>
                      <p className="text-sm text-gray-500">{wf.code} • {wf.steps?.length || 0} adım</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {wf.isDefault && (
                      <Badge variant="secondary">Varsayılan</Badge>
                    )}
                    <Badge className={wf.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                      {wf.isActive ? 'Aktif' : 'Pasif'}
                    </Badge>
                    <Link href={`/workflows/templates/${wf._id}`}>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
