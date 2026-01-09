'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { patientService } from '@/services';
import { activityLogService, ActivityLog } from '@/services/activity-log.service';
import { Patient, PatientStatus } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  Calendar,
  MapPin,
  FileText,
  Edit,
  Trash2,
  Globe,
  Plane,
  Building2,
  Clock,
  Activity,
  AlertTriangle,
  CheckCircle2,
  History
} from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatDateTime, calculateAge, formatPhone, getPatientStatusDisplayName } from '@/lib/utils';

export default function PatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params.id as string;

  const [patient, setPatient] = useState<Patient | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'timeline' | 'documents'>('info');

  useEffect(() => {
    fetchPatient();
    fetchLogs();
  }, [patientId]);

  const fetchPatient = async () => {
    try {
      setIsLoading(true);
      const data = await patientService.getById(patientId);
      setPatient(data);
    } catch (error) {
      console.error('Error fetching patient:', error);
      setError('Hasta bulunamadı');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await activityLogService.getAll({
        entity: 'patient',
        entityId: patientId,
        limit: 50,
      });
      setLogs(response.items);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Bu hastayı silmek istediğinize emin misiniz?')) return;

    try {
      setIsDeleting(true);
      await patientService.delete(patientId);
      router.push('/patients');
    } catch (error) {
      console.error('Error deleting patient:', error);
      alert('Hasta silinirken bir hata oluştu');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (newStatus: PatientStatus) => {
    try {
      await patientService.update(patientId, { status: newStatus });
      fetchPatient();
      fetchLogs();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Durum güncellenirken bir hata oluştu');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      at_airport: 'bg-blue-100 text-blue-700',
      in_transit: 'bg-yellow-100 text-yellow-700',
      at_hospital: 'bg-green-100 text-green-700',
      in_examination: 'bg-teal-100 text-teal-700',
      in_operation: 'bg-red-100 text-red-700',
      in_recovery: 'bg-orange-100 text-orange-700',
      discharged: 'bg-gray-100 text-gray-700',
      at_hotel: 'bg-indigo-100 text-indigo-700',
      departed: 'bg-slate-100 text-slate-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const statusOptions = [
    { value: 'at_airport', label: 'Havalimanında' },
    { value: 'in_transit', label: 'Yolda' },
    { value: 'at_hospital', label: 'Hastanede' },
    { value: 'in_examination', label: 'Muayenede' },
    { value: 'in_operation', label: 'Operasyonda' },
    { value: 'in_recovery', label: 'İyileşme Sürecinde' },
    { value: 'discharged', label: 'Taburcu' },
    { value: 'at_hotel', label: 'Otelde' },
    { value: 'departed', label: 'Ayrıldı' },
  ];

  const getLogIcon = (action: string) => {
    switch (action) {
      case 'create': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'update': return <Edit className="h-4 w-4 text-blue-500" />;
      case 'delete': return <Trash2 className="h-4 w-4 text-red-500" />;
      case 'status_change': return <Activity className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/patients">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Hasta Detayı</h1>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-red-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Hata</h3>
            <p className="text-gray-500">{error || 'Hasta bulunamadı'}</p>
            <Link href="/patients">
              <Button className="mt-4">Geri Dön</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/patients">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {patient.firstName} {patient.lastName}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {patient.identityNumber}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/patients/${patientId}/edit`}>
            <Button variant="secondary">
              <Edit className="h-4 w-4" />
              Düzenle
            </Button>
          </Link>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            <Trash2 className="h-4 w-4" />
            {isDeleting ? 'Siliniyor...' : 'Sil'}
          </Button>
        </div>
      </div>

      {/* Status Badge & Quick Status Change */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">Mevcut Durum:</span>
              <Badge className={getStatusColor(patient.status || 'at_airport')}>
                {getPatientStatusDisplayName(patient.status || 'at_airport')}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Durum Değiştir:</span>
              <select
                value={patient.status || 'at_airport'}
                onChange={(e) => handleStatusChange(e.target.value as PatientStatus)}
                className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          {[
            { id: 'info', label: 'Bilgiler', icon: User },
            { id: 'timeline', label: 'Zaman Çizelgesi', icon: History },
            { id: 'documents', label: 'Belgeler', icon: FileText },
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
          {/* Personal Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Kişisel Bilgiler
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Ad Soyad</p>
                  <p className="font-medium dark:text-white">{patient.firstName} {patient.lastName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">TC/Pasaport No</p>
                  <p className="font-medium dark:text-white">{patient.identityNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Doğum Tarihi</p>
                  <p className="font-medium dark:text-white">
                    {formatDate(patient.dateOfBirth)} ({calculateAge(patient.dateOfBirth)} yaş)
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Cinsiyet</p>
                  <p className="font-medium dark:text-white">
                    {patient.gender === 'male' ? 'Erkek' : patient.gender === 'female' ? 'Kadın' : 'Diğer'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Kan Grubu</p>
                  <p className="font-medium dark:text-white">{patient.bloodType || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Uyruk</p>
                  <p className="font-medium dark:text-white">{patient.nationality || '-'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                İletişim Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gray-400" />
                <span className="dark:text-white">{formatPhone(patient.phone)}</span>
              </div>
              {patient.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span className="dark:text-white">{patient.email}</span>
                </div>
              )}
              {patient.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-gray-400 mt-1" />
                  <span className="dark:text-white">{patient.address}</span>
                </div>
              )}
              {patient.languages && patient.languages.length > 0 && (
                <div className="flex items-center gap-3">
                  <Globe className="h-4 w-4 text-gray-400" />
                  <div className="flex gap-2">
                    {patient.languages.map((lang: string) => (
                      <Badge key={lang} variant="secondary">{lang}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Flight Info */}
          {patient.arrivalFlight && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plane className="h-5 w-5" />
                  Uçuş Bilgileri (Geliş)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Uçuş No</p>
                    <p className="font-medium text-blue-600">{patient.arrivalFlight.flightNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Havayolu</p>
                    <p className="font-medium dark:text-white">{patient.arrivalFlight.airline || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Kalkış</p>
                    <p className="font-medium dark:text-white">{patient.arrivalFlight.departureAirport || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Varış</p>
                    <p className="font-medium dark:text-white">{patient.arrivalFlight.arrivalAirport || '-'}</p>
                  </div>
                  {patient.arrivalFlight.arrivalTime && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Varış Zamanı</p>
                      <p className="font-medium dark:text-white">
                        {formatDateTime(patient.arrivalFlight.arrivalTime)}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Hotel Info */}
          {patient.hotel && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Otel Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Otel Adı</p>
                    <p className="font-medium dark:text-white">{patient.hotel.name || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Oda No</p>
                    <p className="font-medium dark:text-white">{patient.hotel.roomNumber || '-'}</p>
                  </div>
                  {patient.hotel.checkIn && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Giriş</p>
                      <p className="font-medium dark:text-white">{formatDate(patient.hotel.checkIn)}</p>
                    </div>
                  )}
                  {patient.hotel.checkOut && (
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Çıkış</p>
                      <p className="font-medium dark:text-white">{formatDate(patient.hotel.checkOut)}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Medical Notes */}
          {patient.notes && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Tıbbi Notlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{patient.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'timeline' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Hasta Zaman Çizelgesi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-12 w-12 mx-auto text-gray-300 mb-3" />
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
                              {log.action === 'create' && 'Hasta Kaydı Oluşturuldu'}
                              {log.action === 'update' && 'Hasta Bilgileri Güncellendi'}
                              {log.action === 'status_change' && 'Durum Değiştirildi'}
                              {log.action === 'delete' && 'Kayıt Silindi'}
                              {!['create', 'update', 'status_change', 'delete'].includes(log.action) && log.action}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500">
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
                        {log.metadata && Object.keys(log.metadata).length > 0 && (
                          <div className="mt-2 text-sm">
                            <p className="text-gray-500 mb-1">Değişiklikler:</p>
                            <div className="bg-white dark:bg-gray-900 rounded p-2 space-y-1">
                              {Object.entries(log.metadata).map(([key, value]) => (
                                <div key={key} className="flex gap-2">
                                  <span className="text-gray-500">{key}:</span>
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

      {activeTab === 'documents' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Belgeler
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patient.files && patient.files.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {patient.files.map((file: any, index: number) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-blue-500" />
                      <div>
                        <p className="font-medium dark:text-white">{file.name}</p>
                        <p className="text-sm text-gray-500">{file.type || 'Belge'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>Henüz belge yüklenmemiş</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
