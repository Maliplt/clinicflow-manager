'use client';

import { useEffect, useState } from 'react';
import { patientService } from '@/services';
import { Patient, PaginatedResponse, PatientStatus } from '@/types';
import { Button, Card, CardContent, Input, Badge } from '@/components/ui';
import { formatDate, calculateAge, formatPhone, getPatientStatusDisplayName } from '@/lib/utils';
import { Plus, Search, User, Filter, ChevronLeft, ChevronRight, Edit } from 'lucide-react';
import Link from 'next/link';

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<Patient>['meta'] | null>(null);

  useEffect(() => {
    fetchPatients();
  }, [page, statusFilter]);

  const fetchPatients = async (search?: string) => {
    setIsLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search || searchQuery) params.search = search || searchQuery;
      if (statusFilter) params.status = statusFilter;
      
      const response = await patientService.getAll(params);
      setPatients(response.items);
      setMeta(response.meta);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchPatients(searchQuery);
  };

  const handleStatusChange = async (patientId: string, newStatus: PatientStatus) => {
    try {
      await patientService.update(patientId, { status: newStatus });
      fetchPatients();
    } catch (error) {
      console.error('Error updating status:', error);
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
    { value: '', label: 'Tüm Durumlar' },
    { value: 'at_airport', label: 'Havalimanında' },
    { value: 'in_transit', label: 'Yolda' },
    { value: 'at_hospital', label: 'Hastanede' },
    { value: 'in_examination', label: 'Muayenede' },
    { value: 'in_operation', label: 'Operasyonda' },
    { value: 'in_recovery', label: 'İyileşme' },
    { value: 'discharged', label: 'Taburcu' },
    { value: 'at_hotel', label: 'Otelde' },
    { value: 'departed', label: 'Ayrıldı' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Hastalar</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Toplam {meta?.totalItems ?? 0} hasta kaydı
          </p>
        </div>
        <Link href="/patients/new">
          <Button>
            <Plus className="h-4 w-4" />
            Yeni Hasta
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <form onSubmit={handleSearch} className="flex gap-2 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="İsim, TC No veya telefon ile ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="secondary">
                Ara
              </Button>
            </form>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 dark:text-white"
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

      {/* Patients Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Hasta
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    TC/Pasaport
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Telefon
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Diller
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Durum
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Yaş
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
                      <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-28"></div></td>
                      <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div></td>
                      <td className="px-4 py-4"><div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-20"></div></td>
                      <td className="px-4 py-4"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-8"></div></td>
                      <td className="px-4 py-4"><div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16 ml-auto"></div></td>
                    </tr>
                  ))
                ) : patients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <User className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Hasta bulunamadı
                      </h3>
                      <p className="text-gray-500 mb-4">
                        {searchQuery || statusFilter
                          ? 'Arama kriterlerine uygun hasta bulunamadı.'
                          : 'Henüz hasta kaydı bulunmuyor.'}
                      </p>
                      <Link href="/patients/new">
                        <Button>
                          <Plus className="h-4 w-4" />
                          İlk Hastayı Ekle
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ) : (
                  patients.map((patient) => (
                    <tr 
                      key={patient._id} 
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                      onClick={() => window.location.href = `/patients/${patient._id}`}
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-100 text-blue-600 font-medium text-sm">
                            {patient.firstName?.[0]}{patient.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {patient.firstName} {patient.lastName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {patient.gender === 'male' ? 'Erkek' : patient.gender === 'female' ? 'Kadın' : '-'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-gray-900 dark:text-white font-mono">
                          {patient.identityNumber}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {formatPhone(patient.phone)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1 flex-wrap">
                          {patient.languages && patient.languages.length > 0 ? (
                            patient.languages.slice(0, 2).map((lang: string) => (
                              <Badge key={lang} variant="secondary" className="text-xs">
                                {lang}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                          {patient.languages && patient.languages.length > 2 && (
                            <Badge variant="secondary" className="text-xs">
                              +{patient.languages.length - 2}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={patient.status || 'at_airport'}
                          onChange={(e) => handleStatusChange(patient._id, e.target.value as PatientStatus)}
                          className={`px-2 py-1 text-xs font-medium rounded-full border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${getStatusColor(patient.status || 'at_airport')}`}
                        >
                          {statusOptions.filter(o => o.value).map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {calculateAge(patient.dateOfBirth)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Link href={`/patients/${patient._id}/edit`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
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
