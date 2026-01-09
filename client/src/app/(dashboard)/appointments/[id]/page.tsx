'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { appointmentService } from '@/services';
import { activityLogService, ActivityLog } from '@/services/activity-log.service';
import { Appointment, Patient, User, AppointmentStatus } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { formatDate, formatDateTime, getStatusColor, getStatusDisplayName } from '@/lib/utils';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  User as UserIcon, 
  Phone, 
  Mail,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  History
} from 'lucide-react';
import Link from 'next/link';

export default function AppointmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const appointmentId = params.id as string;

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'timeline'>('info');

  useEffect(() => {
    if (appointmentId) {
      fetchAppointment();
      fetchLogs();
    }
  }, [appointmentId]);

  const fetchAppointment = async () => {
    try {
      setIsLoading(true);
      const data = await appointmentService.getById(appointmentId);
      setAppointment(data);
    } catch (error) {
      console.error('Error fetching appointment:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await activityLogService.getAll({
        entity: 'appointment',
        entityId: appointmentId,
        limit: 50,
      });
      setLogs(response.items);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const handleStatusChange = async (newStatus: AppointmentStatus) => {
    try {
      await appointmentService.update(appointmentId, { status: newStatus });
      fetchAppointment();
      fetchLogs();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getLogIcon = (action: string) => {
    switch (action) {
      case 'create':
        return <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full"><CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" /></div>;
      case 'update':
        return <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full"><AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" /></div>;
      case 'cancel':
        return <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full"><XCircle className="h-4 w-4 text-red-600 dark:text-red-400" /></div>;
      default:
        return <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full"><History className="h-4 w-4 text-gray-600 dark:text-gray-400" /></div>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="text-center py-12">
        <Card>
          <CardContent className="p-8">
            <Calendar className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Randevu Bulunamadı</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-4">İstenen randevu mevcut değil veya silinmiş olabilir.</p>
            <Link href="/appointments">
              <Button>
                <ArrowLeft className="h-4 w-4" />
                Randevulara Dön
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const patient = typeof appointment.patient === 'object' ? appointment.patient as Patient : null;
  const doctor = typeof appointment.doctor === 'object' ? appointment.doctor as User : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/appointments">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Randevu Detayı
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {appointment.date && formatDate(appointment.date)} - {appointment.timeSlot}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getStatusColor(appointment.status)}>
            {getStatusDisplayName(appointment.status)}
          </Badge>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {appointment.status === AppointmentStatus.Pending && (
          <Button onClick={() => handleStatusChange(AppointmentStatus.Confirmed)}>
            <CheckCircle2 className="h-4 w-4" />
            Onayla
          </Button>
        )}
        {appointment.status === AppointmentStatus.Confirmed && (
          <Button onClick={() => handleStatusChange(AppointmentStatus.Completed)} variant="success">
            <CheckCircle2 className="h-4 w-4" />
            Tamamla
          </Button>
        )}
        {(appointment.status === AppointmentStatus.Pending || appointment.status === AppointmentStatus.Confirmed) && (
          <Button onClick={() => handleStatusChange(AppointmentStatus.Cancelled)} variant="destructive">
            <XCircle className="h-4 w-4" />
            İptal Et
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          <button
            onClick={() => setActiveTab('info')}
            className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'info'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            Bilgiler
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'timeline'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            Zaman Çizelgesi
          </button>
        </nav>
      </div>

      {/* Info Tab */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Appointment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <Calendar className="h-5 w-5" />
                Randevu Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Tarih</p>
                  <p className="font-medium dark:text-white">
                    {appointment.date ? formatDate(appointment.date) : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Saat</p>
                  <p className="font-medium dark:text-white">{appointment.timeSlot || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Durum</p>
                  <Badge className={getStatusColor(appointment.status)}>
                    {getStatusDisplayName(appointment.status)}
                  </Badge>
                </div>
                {appointment.type && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Tür</p>
                    <p className="font-medium dark:text-white">{appointment.type}</p>
                  </div>
                )}
              </div>
              {appointment.notes && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Notlar</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-1">{appointment.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Patient Info */}
          {patient && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <UserIcon className="h-5 w-5" />
                  Hasta Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 dark:text-blue-400 font-semibold text-lg">
                      {patient.firstName?.[0]}{patient.lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {patient.firstName} {patient.lastName}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {patient.identityNumber || patient.passportNumber}
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  {patient.phone && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Phone className="h-4 w-4" />
                      {patient.phone}
                    </div>
                  )}
                  {patient.email && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Mail className="h-4 w-4" />
                      {patient.email}
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <Link href={`/patients/${patient._id}`}>
                    <Button variant="secondary" size="sm">
                      Hasta Detayı
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Doctor Info */}
          {doctor && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <UserIcon className="h-5 w-5" />
                  Doktor Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <span className="text-green-600 dark:text-green-400 font-semibold text-lg">
                      {doctor.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {doctor.fullName}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {doctor.email}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Timeline Tab */}
      {activeTab === 'timeline' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 dark:text-white">
              <History className="h-5 w-5" />
              Aktivite Geçmişi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <History className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                <p>Henüz aktivite kaydı yok</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700"></div>
                <div className="space-y-6">
                  {logs.map((log) => (
                    <div key={log._id} className="relative flex gap-4">
                      <div className="relative z-10">
                        {getLogIcon(log.action)}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900 dark:text-white">
                              {log.action === 'create' && 'Randevu oluşturuldu'}
                              {log.action === 'update' && 'Randevu güncellendi'}
                              {log.action === 'cancel' && 'Randevu iptal edildi'}
                              {!['create', 'update', 'cancel'].includes(log.action) && log.action}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {formatDateTime(log.createdAt)}
                          </span>
                        </div>
                        {log.userFullName && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            İşlemi Yapan: {log.userFullName}
                          </p>
                        )}
                        {log.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{log.description}</p>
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
