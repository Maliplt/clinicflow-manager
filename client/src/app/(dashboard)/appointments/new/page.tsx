'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { appointmentService, patientService } from '@/services';
import { userService } from '@/services/user.service';
import { Patient, User, CreateAppointmentData } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { ArrowLeft, Save, Calendar, Clock, User as UserIcon, AlertTriangle, Search } from 'lucide-react';
import Link from 'next/link';

export default function NewAppointmentPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<User[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const [formData, setFormData] = useState<CreateAppointmentData>({
    patientId: '',
    doctorId: '',
    dateTime: '',
    duration: 30,
    type: 'Muayene',
    notes: '',
  });

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await userService.getAll({ role: 'doctor' });
      setDoctors(response.items);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const searchPatients = async () => {
    if (!patientSearch.trim()) return;
    
    setIsSearching(true);
    try {
      const results = await patientService.search(patientSearch);
      setPatients(results);
    } catch (error) {
      console.error('Error searching patients:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    setFormData(prev => ({ ...prev, patientId: patient._id }));
    setPatients([]);
    setPatientSearch('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'duration' ? parseInt(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await appointmentService.create(formData);
      router.push('/appointments');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Randevu oluşturulurken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const appointmentTypes = [
    'Muayene',
    'Kontrol',
    'Konsültasyon',
    'Tetkik',
    'Tedavi',
    'Ameliyat',
    'Diğer',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/appointments">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Yeni Randevu</h1>
          <p className="text-gray-600 mt-1">Randevu bilgilerini girin</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Hasta Seçimi */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="h-5 w-5" />
              Hasta Seçimi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedPatient ? (
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-medium">
                    {selectedPatient.firstName?.[0]}{selectedPatient.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{selectedPatient.fullName || `${selectedPatient.firstName} ${selectedPatient.lastName}`}</p>
                    <p className="text-sm text-gray-500">{selectedPatient.identityNumber} • {selectedPatient.phone}</p>
                  </div>
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedPatient(null)}>
                  Değiştir
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Hasta Ara</Label>
                <div className="flex gap-2">
                  <Input
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    placeholder="İsim, TC No veya telefon..."
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), searchPatients())}
                  />
                  <Button type="button" onClick={searchPatients} disabled={isSearching}>
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
                {patients.length > 0 && (
                  <div className="border rounded-lg divide-y max-h-48 overflow-y-auto">
                    {patients.map((patient) => (
                      <button
                        key={patient._id}
                        type="button"
                        onClick={() => handlePatientSelect(patient)}
                        className="w-full p-3 text-left hover:bg-gray-50 flex items-center gap-3"
                      >
                        <div className="flex items-center justify-center h-8 w-8 rounded-full bg-gray-200 text-gray-600 text-sm">
                          {patient.firstName?.[0]}{patient.lastName?.[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{patient.fullName || `${patient.firstName} ${patient.lastName}`}</p>
                          <p className="text-xs text-gray-500">{patient.identityNumber}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Randevu Detayları */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Randevu Detayları
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="doctorId">Doktor *</Label>
              <select
                id="doctorId"
                name="doctorId"
                value={formData.doctorId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Doktor seçin</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="type">Randevu Tipi *</Label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {appointmentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="dateTime">Tarih ve Saat *</Label>
              <Input
                id="dateTime"
                name="dateTime"
                type="datetime-local"
                value={formData.dateTime}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="duration">Süre (dakika)</Label>
              <select
                id="duration"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={15}>15 dakika</option>
                <option value={30}>30 dakika</option>
                <option value={45}>45 dakika</option>
                <option value={60}>1 saat</option>
                <option value={90}>1.5 saat</option>
                <option value={120}>2 saat</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="notes">Notlar</Label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Randevu hakkında ek notlar..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Link href="/appointments">
            <Button type="button" variant="secondary">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading || !formData.patientId}>
            <Save className="h-4 w-4" />
            {isLoading ? 'Kaydediliyor...' : 'Randevuyu Oluştur'}
          </Button>
        </div>
      </form>
    </div>
  );
}
