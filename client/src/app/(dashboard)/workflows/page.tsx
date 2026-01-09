'use client';

import { useState, useEffect } from 'react';
import { workflowService } from '@/services';
import { PatientWorkflow, PatientWorkflowStatus, StepStatus } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { 
  GitBranch, 
  Plus, 
  Search, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  User,
  RefreshCw,
  Filter
} from 'lucide-react';
import Link from 'next/link';
import { formatDateTime, getStatusDisplayName, formatDuration } from '@/lib/utils';

const statusConfig: Record<string, { color: string; bgColor: string; icon: React.ReactNode }> = {
  pending: { color: 'text-yellow-600', bgColor: 'bg-yellow-100', icon: <Clock className="h-4 w-4" /> },
  in_progress: { color: 'text-blue-600', bgColor: 'bg-blue-100', icon: <RefreshCw className="h-4 w-4" /> },
  completed: { color: 'text-green-600', bgColor: 'bg-green-100', icon: <CheckCircle2 className="h-4 w-4" /> },
  cancelled: { color: 'text-red-600', bgColor: 'bg-red-100', icon: <AlertCircle className="h-4 w-4" /> },
  on_hold: { color: 'text-gray-600', bgColor: 'bg-gray-100', icon: <Clock className="h-4 w-4" /> },
};

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<PatientWorkflow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [workflowsRes, statsRes] = await Promise.all([
        workflowService.getPatientWorkflows({
          status: statusFilter !== 'all' ? statusFilter : undefined,
          limit: 50,
        }),
        workflowService.getStats(),
      ]);
      setWorkflows(workflowsRes.items);
      setStats(statsRes);
    } catch (error) {
      console.error('Error fetching workflows:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredWorkflows = workflows.filter((wf) => {
    if (!searchQuery) return true;
    const patient = wf.patient as any;
    const searchLower = searchQuery.toLowerCase();
    return (
      patient?.firstName?.toLowerCase().includes(searchLower) ||
      patient?.lastName?.toLowerCase().includes(searchLower) ||
      patient?.identityNumber?.includes(searchQuery)
    );
  });

  const getStepProgress = (wf: PatientWorkflow) => {
    const completed = wf.steps.filter(s => s.status === StepStatus.Completed).length;
    const total = wf.steps.length;
    return { completed, total, percentage: total > 0 ? (completed / total) * 100 : 0 };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">İş Akışları</h1>
          <p className="text-gray-600 mt-1">Hasta iş akışlarını takip edin ve yönetin</p>
        </div>
        <div className="flex gap-2">
          <Link href="/workflows/templates">
            <Button variant="secondary">
              <GitBranch className="h-4 w-4" />
              Şablonlar
            </Button>
          </Link>
          <Link href="/workflows/new">
            <Button>
              <Plus className="h-4 w-4" />
              Yeni İş Akışı
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <RefreshCw className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Aktif</p>
                  <p className="text-2xl font-bold">{stats.totalActive}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Tamamlanan</p>
                  <p className="text-2xl font-bold">{stats.totalCompleted}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Ort. Süre</p>
                  <p className="text-2xl font-bold">{formatDuration(Math.round(stats.averageDuration))}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Bekleyen</p>
                  <p className="text-2xl font-bold">{stats.byStatus?.pending || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Hasta ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tüm Durumlar</option>
              <option value="pending">Bekleyen</option>
              <option value="in_progress">Devam Eden</option>
              <option value="completed">Tamamlanan</option>
              <option value="cancelled">İptal</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Workflow List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredWorkflows.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <GitBranch className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz iş akışı yok</h3>
            <p className="text-gray-600 mb-4">Yeni bir hasta iş akışı başlatın</p>
            <Link href="/workflows/new">
              <Button>
                <Plus className="h-4 w-4" />
                Yeni İş Akışı Başlat
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredWorkflows.map((wf) => {
            const patient = wf.patient as any;
            const workflow = wf.workflow as any;
            const config = statusConfig[wf.status] || statusConfig.pending;
            const progress = getStepProgress(wf);
            const currentStep = wf.steps.find(s => s.stepOrder === wf.currentStepOrder);

            return (
              <Link key={wf._id} href={`/workflows/${wf._id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`p-2 rounded-lg ${config.bgColor} ${config.color}`}>
                            {config.icon}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {patient?.firstName} {patient?.lastName}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {patient?.identityNumber} • {workflow?.name}
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-3">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>İlerleme</span>
                            <span>{progress.completed}/{progress.total} adım</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-600 transition-all duration-300"
                              style={{ width: `${progress.percentage}%` }}
                            />
                          </div>
                        </div>

                        {/* Steps */}
                        <div className="flex flex-wrap items-center gap-2">
                          {wf.steps.map((step, index) => {
                            const stepDept = step.departmentId as any;
                            const isActive = step.stepOrder === wf.currentStepOrder;
                            const stepStatusConfig = statusConfig[step.status] || statusConfig.pending;
                            
                            return (
                              <div key={index} className="flex items-center">
                                <div 
                                  className={`px-2 py-1 rounded text-xs font-medium ${
                                    isActive 
                                      ? 'bg-blue-600 text-white' 
                                      : step.status === StepStatus.Completed
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-gray-100 text-gray-600'
                                  }`}
                                >
                                  {step.stepName}
                                </div>
                                {index < wf.steps.length - 1 && (
                                  <ArrowRight className="h-4 w-4 text-gray-400 mx-1" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="text-right ml-4">
                        <Badge className={`${config.bgColor} ${config.color} border-0`}>
                          {getStatusDisplayName(wf.status)}
                        </Badge>
                        {wf.priority && wf.priority >= 4 && (
                          <Badge variant="danger" className="ml-2">
                            Öncelikli
                          </Badge>
                        )}
                        <p className="text-xs text-gray-500 mt-2">
                          {formatDateTime(wf.createdAt)}
                        </p>
                        {wf.totalDuration && wf.totalDuration > 0 && (
                          <p className="text-xs text-gray-500">
                            Süre: {formatDuration(wf.totalDuration)}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
