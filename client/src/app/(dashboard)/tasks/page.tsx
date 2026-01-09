'use client';

import { useEffect, useState } from 'react';
import { taskService } from '@/services';
import { Task, PaginatedResponse, TaskStatus, TaskType, TaskPriority } from '@/types';
import { useAuthStore } from '@/stores';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { 
  formatDate, 
  formatDuration,
  getTaskTypeDisplayName, 
  getTaskStatusDisplayName,
  getTaskPriorityDisplayName 
} from '@/lib/utils';
import { 
  Plus, 
  ClipboardList, 
  Clock, 
  User, 
  Filter, 
  CheckCircle2,
  Play,
  Pause,
  ArrowRightLeft,
  Timer,
  Building2,
  Users
} from 'lucide-react';
import Link from 'next/link';

export default function TasksPage() {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [meta, setMeta] = useState<PaginatedResponse<Task>['meta'] | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [stats, setStats] = useState<{
    total: number;
    todo: number;
    inProgress: number;
    completed: number;
    avgDuration: number;
  } | null>(null);

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [statusFilter, typeFilter]);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const params: { status?: TaskStatus; type?: TaskType } = {};
      if (statusFilter) params.status = statusFilter as TaskStatus;
      if (typeFilter) params.type = typeFilter as TaskType;
      
      const response = await taskService.getAll(params);
      setTasks(response.items);
      setMeta(response.meta);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await taskService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleStartTask = async (taskId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await taskService.start(taskId);
      fetchTasks();
      fetchStats();
    } catch (error) {
      console.error('Error starting task:', error);
    }
  };

  const handleCompleteTask = async (taskId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await taskService.complete(taskId);
      fetchTasks();
      fetchStats();
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const statusOptions = [
    { value: '', label: 'Tümü' },
    { value: 'todo', label: 'Bekliyor' },
    { value: 'in_progress', label: 'Devam Ediyor' },
    { value: 'completed', label: 'Tamamlandı' },
    { value: 'transferred', label: 'Transfer' },
  ];

  const typeOptions = [
    { value: '', label: 'Tümü' },
    { value: 'patient_transfer', label: 'Hasta Transferi' },
    { value: 'patient_pickup', label: 'Hasta Karşılama' },
    { value: 'examination', label: 'Muayene' },
    { value: 'operation', label: 'Operasyon' },
    { value: 'accounting', label: 'Muhasebe' },
    { value: 'general', label: 'Genel' },
  ];

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'bg-gray-100 text-gray-700',
      medium: 'bg-blue-100 text-blue-700',
      high: 'bg-orange-100 text-orange-700',
      urgent: 'bg-red-100 text-red-700',
    };
    return colors[priority] || 'bg-gray-100 text-gray-700';
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      todo: 'bg-yellow-100 text-yellow-700',
      in_progress: 'bg-blue-100 text-blue-700',
      waiting_approval: 'bg-purple-100 text-purple-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      transferred: 'bg-indigo-100 text-indigo-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'patient_transfer':
      case 'patient_pickup':
        return <ArrowRightLeft className="h-4 w-4" />;
      case 'examination':
      case 'operation':
        return <Users className="h-4 w-4" />;
      case 'accounting':
        return <Building2 className="h-4 w-4" />;
      default:
        return <ClipboardList className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="h-7 w-7 text-blue-600" />
            Görevler
          </h1>
          <p className="text-gray-600 mt-1">
            CRM tarzı görev ve iş takibi
          </p>
        </div>
        <Link href="/tasks/new">
          <Button>
            <Plus className="h-4 w-4" />
            Yeni Görev
          </Button>
        </Link>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <ClipboardList className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Toplam</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Pause className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Bekliyor</p>
                  <p className="text-2xl font-bold">{stats.todo}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Play className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Devam Eden</p>
                  <p className="text-2xl font-bold">{stats.inProgress}</p>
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
                  <p className="text-sm text-gray-500">Tamamlandı</p>
                  <p className="text-2xl font-bold">{stats.completed}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Timer className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Ort. Süre</p>
                  <p className="text-lg font-bold">{formatDuration(Math.round(stats.avgDuration))}</p>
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
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Durum:</span>
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setStatusFilter(option.value)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    statusFilter === option.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-gray-600">Tip:</span>
              {typeOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setTypeFilter(option.value)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    typeFilter === option.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks List */}
      <div className="space-y-4">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : tasks.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ClipboardList className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Görev bulunamadı
              </h3>
              <p className="text-gray-500 mb-4">
                {statusFilter || typeFilter
                  ? 'Bu filtrelere uygun görev bulunmuyor.'
                  : 'Henüz görev kaydı bulunmuyor.'}
              </p>
              <Link href="/tasks/new">
                <Button>
                  <Plus className="h-4 w-4" />
                  İlk Görevi Oluştur
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          tasks.map((task) => {
            const assignedTo = typeof task.assignedTo === 'object' ? task.assignedTo : null;
            const patients = task.patients || [];
            const department = typeof task.department === 'object' ? task.department : null;
            const isCompleted = task.status === TaskStatus.Completed;
            const canStart = task.status === TaskStatus.Todo;
            const canComplete = task.status === TaskStatus.InProgress;
            
            return (
              <Link key={task._id} href={`/tasks/${task._id}`}>
                <Card className={`hover:shadow-md transition-shadow cursor-pointer ${isCompleted ? 'opacity-60' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Type Icon */}
                      <div className={`p-2.5 rounded-lg ${
                        task.type.includes('patient') ? 'bg-blue-100 text-blue-600' :
                        task.type === 'examination' || task.type === 'operation' ? 'bg-teal-100 text-teal-600' :
                        task.type === 'accounting' ? 'bg-emerald-100 text-emerald-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {getTypeIcon(task.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className={`font-medium text-gray-900 ${isCompleted ? 'line-through' : ''}`}>
                                {task.title}
                              </h3>
                              <Badge className="text-xs bg-gray-100 text-gray-600">
                                {getTaskTypeDisplayName(task.type)}
                              </Badge>
                            </div>
                            {task.description && (
                              <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                                {task.description}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <Badge className={getPriorityColor(task.priority)}>
                              {getTaskPriorityDisplayName(task.priority)}
                            </Badge>
                            <Badge className={getStatusColor(task.status)}>
                              {getTaskStatusDisplayName(task.status)}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                          {assignedTo && (
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {assignedTo.fullName}
                            </span>
                          )}
                          {department && (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {department.name}
                            </span>
                          )}
                          {patients.length > 0 && (
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {patients.length} hasta
                            </span>
                          )}
                          {task.dueDate && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDate(task.dueDate)}
                            </span>
                          )}
                          {task.totalDuration && task.totalDuration > 0 && (
                            <span className="flex items-center gap-1">
                              <Timer className="h-3 w-3" />
                              {formatDuration(task.totalDuration)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {canStart && (
                          <button
                            onClick={(e) => handleStartTask(task._id, e)}
                            className="p-2 rounded-lg hover:bg-blue-100 transition-colors"
                            title="Başlat"
                          >
                            <Play className="h-5 w-5 text-blue-600" />
                          </button>
                        )}
                        {canComplete && (
                          <button
                            onClick={(e) => handleCompleteTask(task._id, e)}
                            className="p-2 rounded-lg hover:bg-green-100 transition-colors"
                            title="Tamamla"
                          >
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                          </button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
