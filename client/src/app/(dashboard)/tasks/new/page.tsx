'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { taskService, departmentService, patientService } from '@/services';
import { userService } from '@/services/user.service';
import { User, Patient, Department, CreateTaskData, TaskPriority, TaskType } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { 
  ArrowLeft, 
  Save, 
  ClipboardList, 
  AlertTriangle, 
  Flag, 
  MapPin,
  Users,
  Building2
} from 'lucide-react';
import Link from 'next/link';

export default function NewTaskPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);

  const [formData, setFormData] = useState<Partial<CreateTaskData>>({
    title: '',
    description: '',
    type: TaskType.General,
    priority: TaskPriority.Medium,
    dueDate: '',
    assignedTo: '',
    department: '',
    targetDepartment: '',
  });

  useEffect(() => {
    Promise.all([fetchUsers(), fetchPatients(), fetchDepartments()]);
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await userService.getAll({});
      setUsers(response.items);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await patientService.getAll({ limit: 100 });
      setPatients(response.items);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getAll();
      setDepartments(response.items);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePatientToggle = (patientId: string) => {
    setSelectedPatients(prev => 
      prev.includes(patientId)
        ? prev.filter(id => id !== patientId)
        : [...prev, patientId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const data: CreateTaskData = {
        ...formData as CreateTaskData,
        patients: selectedPatients.length > 0 ? selectedPatients : undefined,
      };

      await taskService.create(data);
      router.push('/tasks');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Görev oluşturulurken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const priorityOptions = [
    { value: 'low', label: 'Düşük', color: 'text-gray-600' },
    { value: 'medium', label: 'Normal', color: 'text-blue-600' },
    { value: 'high', label: 'Yüksek', color: 'text-orange-600' },
    { value: 'urgent', label: 'Acil', color: 'text-red-600' },
  ];

  const typeOptions = [
    { value: 'patient_transfer', label: 'Hasta Transferi' },
    { value: 'patient_pickup', label: 'Hasta Karşılama' },
    { value: 'patient_registration', label: 'Hasta Kayıt' },
    { value: 'examination', label: 'Muayene' },
    { value: 'operation', label: 'Operasyon' },
    { value: 'accounting', label: 'Muhasebe' },
    { value: 'documentation', label: 'Dokümantasyon' },
    { value: 'general', label: 'Genel' },
    { value: 'followup', label: 'Takip' },
  ];

  const isTransferType = formData.type === 'patient_transfer' || formData.type === 'patient_pickup';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/tasks">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Yeni Görev</h1>
          <p className="text-gray-600 mt-1">Görev bilgilerini girin</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Görev Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              Görev Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Görev Başlığı *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Görev başlığını girin..."
                  required
                />
              </div>
              <div>
                <Label htmlFor="type">Görev Tipi *</Label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {typeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Açıklama</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Görev hakkında detaylı açıklama..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Atama ve Öncelik */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flag className="h-5 w-5" />
              Atama ve Öncelik
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="assignedTo">Atanan Kişi *</Label>
              <select
                id="assignedTo"
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Kişi seçin</option>
                {users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.fullName} ({user.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="priority">Öncelik</Label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="dueDate">Teslim Tarihi</Label>
              <Input
                id="dueDate"
                name="dueDate"
                type="datetime-local"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="scheduledStart">Planlanan Başlangıç</Label>
              <Input
                id="scheduledStart"
                name="scheduledStart"
                type="datetime-local"
                value={formData.scheduledStart}
                onChange={handleChange}
              />
            </div>
          </CardContent>
        </Card>

        {/* Departman */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Departman
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="department">Departman</Label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Departman seçin</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
            {isTransferType && (
              <div>
                <Label htmlFor="targetDepartment">Hedef Departman</Label>
                <select
                  id="targetDepartment"
                  name="targetDepartment"
                  value={formData.targetDepartment}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Hedef departman seçin</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hasta Seçimi */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Hastalar
              {selectedPatients.length > 0 && (
                <span className="ml-2 text-sm font-normal text-blue-600">
                  ({selectedPatients.length} seçili)
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-64 overflow-y-auto border rounded-lg">
              {patients.length === 0 ? (
                <p className="p-4 text-center text-gray-500">Hasta bulunamadı</p>
              ) : (
                <div className="divide-y">
                  {patients.map((patient) => (
                    <label 
                      key={patient._id}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPatients.includes(patient._id)}
                        onChange={() => handlePatientToggle(patient._id)}
                        className="h-4 w-4 text-blue-600 rounded border-gray-300"
                      />
                      <div>
                        <p className="font-medium">{patient.firstName} {patient.lastName}</p>
                        <p className="text-sm text-gray-500">{patient.identityNumber}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Transfer Lokasyonları */}
        {isTransferType && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Lokasyonlar
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="pickupAddress">Alış Adresi</Label>
                <Input
                  id="pickupAddress"
                  name="pickupAddress"
                  placeholder="Hastanın alınacağı adres..."
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    pickupLocation: { ...prev.pickupLocation, address: e.target.value }
                  }))}
                />
              </div>
              <div>
                <Label htmlFor="dropoffAddress">Bırakış Adresi</Label>
                <Input
                  id="dropoffAddress"
                  name="dropoffAddress"
                  placeholder="Hastanın bırakılacağı adres..."
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    dropoffLocation: { ...prev.dropoffLocation, address: e.target.value }
                  }))}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <Link href="/tasks">
            <Button type="button" variant="secondary">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading}>
            <Save className="h-4 w-4" />
            {isLoading ? 'Kaydediliyor...' : 'Görevi Kaydet'}
          </Button>
        </div>
      </form>
    </div>
  );
}
