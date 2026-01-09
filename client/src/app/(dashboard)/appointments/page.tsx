'use client';

import { useEffect, useState } from 'react';
import { appointmentService } from '@/services';
import { Appointment, PaginatedResponse, User as UserType } from '@/types';
import { Button, Card, CardContent, Badge } from '@/components/ui';
import { formatDate, formatTime, getStatusColor, getStatusDisplayName } from '@/lib/utils';
import { Plus, Calendar, Clock, User as UserIcon, Filter, Edit, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [meta, setMeta] = useState<PaginatedResponse<Appointment>['meta'] | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter, page]);

  const fetchAppointments = async () => {
    setIsLoading(true);
    try {
      const params: { status?: string; page?: number; limit?: number } = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      
      const response = await appointmentService.getAll(params);
      setAppointments(response.items || []);
      setMeta(response.meta);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setAppointments([]);
    } finally {
      setIsLoading(false);
    }
  };

  const statusOptions = [
    { value: '', label: 'Tümü' },
    { value: 'pending', label: 'Beklemede' },
    { value: 'confirmed', label: 'Onaylandı' },
    { value: 'completed', label: 'Tamamlandı' },
    { value: 'cancelled', label: 'İptal Edildi' },
  ];

  // Safe date formatting helper
  const safeFormatDate = (date: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions): string => {
    if (!date) return '-';
    try {
      return formatDate(date, options);
    } catch {
      return '-';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Randevular</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Toplam {meta?.totalItems ?? 0} randevu
          </p>
        </div>
        <Link href="/appointments/new">
          <Button>
            <Plus className="h-4 w-4" />
            Yeni Randevu
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Durum:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => { setStatusFilter(option.value); setPage(1); }}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    statusFilter === option.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appointments Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Tarih / Saat
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Hasta
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Doktor
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Tür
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
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-28"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16 ml-auto"></div>
                      </td>
                    </tr>
                  ))
                ) : appointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Randevu bulunamadı
                      </h3>
                      <p className="text-gray-500 dark:text-gray-400 mb-4">
                        {statusFilter
                          ? 'Bu durumda randevu bulunmuyor.'
                          : 'Henüz randevu kaydı bulunmuyor.'}
                      </p>
                      <Link href="/appointments/new">
                        <Button>
                          <Plus className="h-4 w-4" />
                          İlk Randevuyu Oluştur
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ) : (
                  appointments.map((appointment) => {
                    const patient = typeof appointment.patient === 'object' ? appointment.patient : null;
                    const doctor = typeof appointment.doctor === 'object' ? appointment.doctor as UserType : null;
                    
                    // Safe date extraction
                    const appointmentDate = appointment.date;
                    const timeDisplay = appointment.timeSlot || '-';
                    
                    return (
                      <tr 
                        key={appointment._id} 
                        className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                        onClick={() => window.location.href = `/appointments/${appointment._id}`}
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex flex-col items-center justify-center h-12 w-12 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                              <span className="text-xs font-medium">
                                {safeFormatDate(appointmentDate, { day: 'numeric', month: 'short' })}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {safeFormatDate(appointmentDate, { weekday: 'long' })}
                              </p>
                              <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {timeDisplay}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-medium">
                              {patient?.firstName?.[0] || '?'}{patient?.lastName?.[0] || ''}
                            </div>
                            <span className="text-sm text-gray-900 dark:text-white">
                              {patient?.fullName || (patient?.firstName ? `${patient.firstName} ${patient.lastName}` : 'Hasta bilgisi yok')}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            {doctor?.fullName || 'Doktor bilgisi yok'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            {appointment.type || 'Muayene'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <Badge className={getStatusColor(appointment.status)}>
                            {getStatusDisplayName(appointment.status)}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <Link href={`/appointments/${appointment._id}`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Sayfa {meta.page} / {meta.totalPages} (Toplam {meta.totalItems} kayıt)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={!meta.hasPreviousPage}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Önceki
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={!meta.hasNextPage}
                >
                  Sonraki
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
