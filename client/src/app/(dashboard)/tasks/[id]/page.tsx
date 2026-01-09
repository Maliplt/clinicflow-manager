'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { taskService } from '@/services';
import { activityLogService, ActivityLog } from '@/services/activity-log.service';
import { Task, TaskStatus } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import {
  ArrowLeft,
  ClipboardList,
  User,
  Calendar,
  Clock,
  Play,
  CheckCircle2,
  ArrowRightLeft,
  Edit,
  Trash2,
  History,
  AlertTriangle,
  Building2
} from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatDateTime, formatDuration, getTaskStatusDisplayName, getTaskTypeDisplayName, getTaskPriorityDisplayName } from '@/lib/utils';

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'timeline'>('info');

  useEffect(() => {
    fetchTask();
    fetchLogs();
  }, [taskId]);

  const fetchTask = async () => {
    try {
      setIsLoading(true);
      const data = await taskService.getById(taskId);
      setTask(data);
    } catch (error) {
      console.error('Error fetching task:', error);
      setError('Görev bulunamadı');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await activityLogService.getAll({
        entity: 'task',
        entityId: taskId,
        limit: 50,
      });
      setLogs(response.items);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const handleStart = async () => {
    try {
      await taskService.start(taskId);
      fetchTask();
      fetchLogs();
    } catch (error) {
      console.error('Error starting task:', error);
    }
  };

  const handleComplete = async () => {
    try {
      await taskService.complete(taskId);
      fetchTask();
      fetchLogs();
    } catch (error) {
      console.error('Error completing task:', error);
    }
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

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'bg-gray-100 text-gray-700',
      medium: 'bg-blue-100 text-blue-700',
      high: 'bg-orange-100 text-orange-700',
      urgent: 'bg-red-100 text-red-700',
    };
    return colors[priority] || 'bg-gray-100 text-gray-700';
  };

  const getLogIcon = (action: string) => {
    switch (action) {
      case 'create': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'update': return <Edit className="h-4 w-4 text-blue-500" />;
      case 'start': return <Play className="h-4 w-4 text-blue-500" />;
      case 'complete': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'assign': return <User className="h-4 w-4 text-indigo-500" />;
      case 'transfer': return <ArrowRightLeft className="h-4 w-4 text-orange-500" />;
      case 'status_change': return <ClipboardList className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getLogMessage = (log: ActivityLog) => {
    const user = typeof log.userId === 'object' ? (log.userId as any).fullName : 'Sistem';
    
    switch (log.action) {
      case 'create':
        return `${user} görevi oluşturdu`;
      case 'start':
        return `${user} göreve başladı`;
      case 'complete':
        return `${user} görevi tamamladı`;
      case 'assign':
        return `${user} görevi atadı`;
      case 'transfer':
        return `${user} görevi transfer etti`;
      case 'update':
        return `${user} görevi güncelledi`;
      case 'status_change':
        return `${user} görev durumunu değiştirdi`;
      default:
        return log.description || `${user} işlem yaptı`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/tasks">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Görev Detayı</h1>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-red-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Hata</h3>
            <p className="text-gray-500">{error || 'Görev bulunamadı'}</p>
            <Link href="/tasks">
              <Button className="mt-4">Geri Dön</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const assignee = typeof task.assignedTo === 'object' ? task.assignedTo : null;
  const patients = task.patients || [];
  const patient = patients.length > 0 && typeof patients[0] === 'object' ? patients[0] : null;
  const department = typeof task.department === 'object' ? task.department : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/tasks">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {task.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {getTaskTypeDisplayName(task.type)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {task.status === 'todo' && (
            <Button onClick={handleStart}>
              <Play className="h-4 w-4" />
              Başlat
            </Button>
          )}
          {task.status === 'in_progress' && (
            <Button onClick={handleComplete} variant="success">
              <CheckCircle2 className="h-4 w-4" />
              Tamamla
            </Button>
          )}
        </div>
      </div>

      {/* Status & Priority Badges */}
      <div className="flex items-center gap-4">
        <Badge className={getStatusColor(task.status)}>
          {getTaskStatusDisplayName(task.status)}
        </Badge>
        <Badge className={getPriorityColor(task.priority)}>
          {getTaskPriorityDisplayName(task.priority)} Öncelik
        </Badge>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          {[
            { id: 'info', label: 'Bilgiler', icon: ClipboardList },
            { id: 'timeline', label: 'Zaman Çizelgesi', icon: History },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Task Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <ClipboardList className="h-5 w-5" />
                Görev Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {task.description && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Açıklama</p>
                  <p className="text-gray-900 dark:text-white mt-1">{task.description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                {task.dueDate && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Bitiş Tarihi</p>
                    <p className="font-medium dark:text-white">{formatDate(task.dueDate)}</p>
                  </div>
                )}
                {task.actualStart && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Başlangıç</p>
                    <p className="font-medium dark:text-white">{formatDateTime(task.actualStart)}</p>
                  </div>
                )}
                {task.actualEnd && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Bitiş</p>
                    <p className="font-medium dark:text-white">{formatDateTime(task.actualEnd)}</p>
                  </div>
                )}
                {task.totalDuration && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Süre</p>
                    <p className="font-medium dark:text-white">
                      {task.totalDuration} dakika
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Assignee */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <User className="h-5 w-5" />
                Atanan Kişi
              </CardTitle>
            </CardHeader>
            <CardContent>
              {assignee ? (
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 font-medium">
                      {(assignee as any).firstName?.[0]}{(assignee as any).lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium dark:text-white">
                      {(assignee as any).fullName || `${(assignee as any).firstName} ${(assignee as any).lastName}`}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {(assignee as any).email}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400">Henüz atanmadı</p>
              )}
            </CardContent>
          </Card>

          {/* Patient Info */}
          {patient && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <User className="h-5 w-5" />
                  İlişkili Hasta
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Link href={`/patients/${(patient as any)._id}`} className="block hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg p-3 -m-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-green-600 font-medium">
                        {(patient as any).firstName?.[0]}{(patient as any).lastName?.[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium dark:text-white">
                        {(patient as any).firstName} {(patient as any).lastName}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {(patient as any).identityNumber}
                      </p>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Department */}
          {department && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <Building2 className="h-5 w-5" />
                  Departman
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div 
                    className="h-10 w-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: (department as any).color || '#3B82F6' }}
                  >
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium dark:text-white">{(department as any).name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{(department as any).code}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'timeline' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 dark:text-white">
              <History className="h-5 w-5" />
              Görev Zaman Çizelgesi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Clock className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                <p>Henüz kayıt bulunmuyor</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700"></div>
                <div className="space-y-6">
                  {logs.map((log, index) => (
                    <div key={log._id || index} className="relative pl-10">
                      <div className="absolute left-2.5 w-3 h-3 rounded-full bg-white dark:bg-gray-800 border-2 border-blue-500"></div>
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getLogIcon(log.action)}
                            <span className="font-medium text-gray-900 dark:text-white">
                              {getLogMessage(log)}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {formatDateTime(log.createdAt)}
                          </span>
                        </div>
                        {log.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{log.description}</p>
                        )}
                        {log.metadata && Object.keys(log.metadata).length > 0 && (
                          <div className="mt-2 text-sm">
                            <p className="text-gray-500 dark:text-gray-400 mb-1">Değişiklikler:</p>
                            <div className="bg-white dark:bg-gray-900 rounded p-2 space-y-1">
                              {Object.entries(log.metadata).map(([key, value]) => (
                                <div key={key} className="flex gap-2">
                                  <span className="text-gray-500 dark:text-gray-400">{key}:</span>
                                  <span className="text-gray-700 dark:text-gray-300">{String(value)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
