'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores';
import { Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { appointmentService, taskService, patientService } from '@/services';
import { Patient, PatientStatus, Appointment, Task } from '@/types';
import { formatDate, formatTime, getStatusColor, getStatusDisplayName, getRoleDisplayName, getPatientStatusDisplayName } from '@/lib/utils';
import {
  Calendar,
  Users,
  ClipboardList,
  Clock,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Plane,
  Truck,
  Building2,
  Activity,
  UserPlus,
  Stethoscope,
} from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  appointments: {
    total: number;
    completed: number;
    upcoming: number;
    cancelled: number;
  };
  tasks: {
    total: number;
    todo: number;
    inProgress: number;
    completed: number;
  };
}

interface PatientStats {
  atAirport: number;
  inTransit: number;
  atHospital: number;
  inOperation: number;
  inRecovery: number;
  atHotel: number;
  total: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [patientStats, setPatientStats] = useState<PatientStats | null>(null);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [recentPatients, setRecentPatients] = useState<Patient[]>([]);
  const [activeTasks, setActiveTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appointmentStats, taskStats, patientsRes, appointmentsRes, tasksRes] = await Promise.all([
          appointmentService.getTodayStats(),
          taskService.getStats(),
          patientService.getAll({ limit: 100 }),
          appointmentService.getAll({ limit: 5, status: 'pending' }),
          taskService.getAll({ limit: 5, status: 'in_progress' as any }),
        ]);
        
        setStats({
          appointments: appointmentStats,
          tasks: taskStats,
        });
        
        // Calculate patient stats by status
        const patients = patientsRes.items;
        setPatientStats({
          atAirport: patients.filter(p => p.status === PatientStatus.AtAirport).length,
          inTransit: patients.filter(p => p.status === PatientStatus.InTransit).length,
          atHospital: patients.filter(p => p.status === PatientStatus.AtHospital).length,
          inOperation: patients.filter(p => p.status === PatientStatus.InOperation).length,
          inRecovery: patients.filter(p => p.status === PatientStatus.InRecovery).length,
          atHotel: patients.filter(p => p.status === PatientStatus.AtHotel).length,
          total: patientsRes.meta?.totalItems || patients.length,
        });
        
        setRecentPatients(patients.slice(0, 5));
        setUpcomingAppointments(appointmentsRes.items);
        setActiveTasks(tasksRes.items);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const mainStatCards = [
    {
      title: 'Toplam Hasta',
      value: patientStats?.total ?? 0,
      icon: <Users className="h-5 w-5" />,
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
      link: '/patients',
    },
    {
      title: 'Bugünkü Randevular',
      value: stats?.appointments.total ?? 0,
      icon: <Calendar className="h-5 w-5" />,
      color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
      link: '/appointments',
    },
    {
      title: 'Aktif Görevler',
      value: (stats?.tasks.todo ?? 0) + (stats?.tasks.inProgress ?? 0),
      icon: <ClipboardList className="h-5 w-5" />,
      color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
      link: '/tasks',
    },
    {
      title: 'Tamamlanan Görevler',
      value: stats?.tasks.completed ?? 0,
      icon: <CheckCircle className="h-5 w-5" />,
      color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
      link: '/tasks?status=completed',
    },
  ];

  const patientLocationCards = [
    { label: 'Havalimanı', value: patientStats?.atAirport ?? 0, icon: Plane, bgColor: 'bg-blue-50 dark:bg-blue-900/20', iconColor: 'text-blue-600 dark:text-blue-400' },
    { label: 'Yolda', value: patientStats?.inTransit ?? 0, icon: Truck, bgColor: 'bg-yellow-50 dark:bg-yellow-900/20', iconColor: 'text-yellow-600 dark:text-yellow-400' },
    { label: 'Hastane', value: patientStats?.atHospital ?? 0, icon: Building2, bgColor: 'bg-green-50 dark:bg-green-900/20', iconColor: 'text-green-600 dark:text-green-400' },
    { label: 'Ameliyat', value: patientStats?.inOperation ?? 0, icon: Activity, bgColor: 'bg-red-50 dark:bg-red-900/20', iconColor: 'text-red-600 dark:text-red-400' },
    { label: 'Toparlanma', value: patientStats?.inRecovery ?? 0, icon: Stethoscope, bgColor: 'bg-purple-50 dark:bg-purple-900/20', iconColor: 'text-purple-600 dark:text-purple-400' },
    { label: 'Otel', value: patientStats?.atHotel ?? 0, icon: Building2, bgColor: 'bg-indigo-50 dark:bg-indigo-900/20', iconColor: 'text-indigo-600 dark:text-indigo-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Hoş Geldiniz, {user?.fullName?.split(' ')[0]}! 
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {formatDate(new Date(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Badge variant="primary" className="mt-2 md:mt-0 w-fit">
          {user?.role ? getRoleDisplayName(user.role) : ''}
        </Badge>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {mainStatCards.map((stat, index) => (
          <Link key={index} href={stat.link}>
            <Card className="hover:shadow-md transition-all cursor-pointer hover:scale-[1.02]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {isLoading ? '...' : stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.color}`}>
                    {stat.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Patient Location Overview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Hasta Konum Dağılımı
          </CardTitle>
          <Link 
            href="/transport" 
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            Detaylar <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {patientLocationCards.map((item, index) => (
              <div 
                key={index}
                className={`p-4 rounded-xl ${item.bgColor} text-center transition-transform hover:scale-105`}
              >
                <item.icon className={`h-6 w-6 mx-auto mb-2 ${item.iconColor}`} />
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {isLoading ? '...' : item.value}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{item.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Yaklaşan Randevular
            </CardTitle>
            <Link 
              href="/appointments" 
              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
            >
              Tümü <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mt-2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Calendar className="h-12 w-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                <p>Bekleyen randevu yok</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.map((appointment) => {
                  const patient = appointment.patient as any;
                  return (
                    <Link 
                      key={appointment._id} 
                      href={`/appointments/${appointment._id}`}
                      className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {patient?.firstName} {patient?.lastName}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {appointment.date && new Date(appointment.date).toLocaleDateString('tr-TR')} 
                          {appointment.timeSlot && ` • ${appointment.timeSlot}`}
                        </p>
                      </div>
                      <Badge variant="warning">Bekliyor</Badge>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              Devam Eden Görevler
            </CardTitle>
            <Link 
              href="/tasks" 
              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
            >
              Tümü <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mt-2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeTasks.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <ClipboardList className="h-12 w-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                <p>Aktif görev yok</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeTasks.map((task) => (
                  <Link 
                    key={task._id} 
                    href={`/tasks/${task._id}`}
                    className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">
                        {task.title}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {task.description || 'Açıklama yok'}
                      </p>
                    </div>
                    <Badge variant="primary">Devam Ediyor</Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Patients */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Son Eklenen Hastalar
          </CardTitle>
          <Link 
            href="/patients" 
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            Tümü <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-3"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto mt-2"></div>
                </div>
              ))}
            </div>
          ) : recentPatients.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Users className="h-12 w-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
              <p>Henüz hasta eklenmemiş</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {recentPatients.map((patient) => (
                <Link
                  key={patient._id}
                  href={`/patients/${patient._id}`}
                  className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all text-center hover:scale-105"
                >
                  <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-blue-600 dark:text-blue-400 font-medium">
                      {patient.firstName?.[0]}{patient.lastName?.[0]}
                    </span>
                  </div>
                  <p className="font-medium text-gray-900 dark:text-white text-sm truncate">
                    {patient.firstName} {patient.lastName}
                  </p>
                  <Badge 
                    className={`mt-2 text-xs ${
                      patient.status === PatientStatus.AtAirport ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      patient.status === PatientStatus.InTransit ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                      patient.status === PatientStatus.AtHospital ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      patient.status === PatientStatus.InOperation ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {getPatientStatusDisplayName(patient.status)}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
