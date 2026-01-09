'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { workflowService, patientService } from '@/services';
import { Patient, Workflow } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { ArrowLeft, Save, GitBranch, Search, User, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function NewWorkflowPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [patients, setPatients] = useState<Patient[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);

  const [formData, setFormData] = useState({
    patientId: '',
    selectedPatient: null as Patient | null,
    workflowId: '',
    priority: 3,
    notes: '',
  });

  useEffect(() => {
    fetchWorkflows();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (patientSearch.length >= 2) {
        searchPatients(patientSearch);
      } else {
        setPatients([]);
        setShowPatientDropdown(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [patientSearch]);

  const fetchWorkflows = async () => {
    try {
      const response = await workflowService.getAll({ isActive: true, limit: 50 });
      setWorkflows(response.items);
    } catch (error) {
      console.error('Error fetching workflows:', error);
    }
  };

  const searchPatients = async (search: string) => {
    try {
      const response = await patientService.getAll({ search, limit: 10 });
      setPatients(response.items);
      setShowPatientDropdown(response.items.length > 0);
    } catch (error) {
      console.error('Error searching patients:', error);
      setPatients([]);
    }
  };

  const selectPatient = (patient: Patient) => {
    setFormData(prev => ({
      ...prev,
      patientId: patient._id,
      selectedPatient: patient,
    }));
    setPatientSearch(`${patient.firstName} ${patient.lastName}`);
    setShowPatientDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientId) {
      setError('Lütfen bir hasta seçin');
      return;
    }
    if (!formData.workflowId) {
      setError('Lütfen bir iş akışı şablonu seçin');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await workflowService.startPatientWorkflow({
        patientId: formData.patientId,
        workflowId: formData.workflowId,
        priority: formData.priority,
        notes: formData.notes,
      });
      router.push('/workflows');
    } catch (err: any) {
      setError(err.response?.data?.message || 'İş akışı başlatılırken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/workflows">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Yeni İş Akışı</h1>
          <p className="text-gray-600 mt-1">Hasta için yeni iş akışı başlatın</p>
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
              <User className="h-5 w-5" />
              Hasta Seçimi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Label htmlFor="patient">Hasta Ara *</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="patient"
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  placeholder="Hasta adı veya TC/Pasaport No..."
                  className="pl-10"
                />
              </div>
              
              {showPatientDropdown && patients.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-auto">
                  {patients.map((patient) => (
                    <button
                      key={patient._id}
                      type="button"
                      onClick={() => selectPatient(patient)}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3"
                    >
                      <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium text-sm">
                          {patient.firstName[0]}{patient.lastName[0]}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{patient.firstName} {patient.lastName}</p>
                        <p className="text-sm text-gray-500">{patient.identityNumber}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {formData.selectedPatient && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="font-medium text-blue-900">
                  {formData.selectedPatient.firstName} {formData.selectedPatient.lastName}
                </p>
                <p className="text-sm text-blue-700">
                  {formData.selectedPatient.identityNumber} • {formData.selectedPatient.phone}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* İş Akışı Seçimi */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-5 w-5" />
              İş Akışı Şablonu
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="workflow">Şablon Seçin *</Label>
              <select
                id="workflow"
                value={formData.workflowId}
                onChange={(e) => setFormData(prev => ({ ...prev, workflowId: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">İş akışı şablonu seçin</option>
                {workflows.map((wf) => (
                  <option key={wf._id} value={wf._id}>
                    {wf.name} ({wf.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="priority">Öncelik (1-5)</Label>
              <select
                id="priority"
                value={formData.priority}
                onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={1}>1 - Düşük</option>
                <option value={2}>2 - Normal</option>
                <option value={3}>3 - Orta</option>
                <option value={4}>4 - Yüksek</option>
                <option value={5}>5 - Acil</option>
              </select>
            </div>

            <div>
              <Label htmlFor="notes">Notlar</Label>
              <textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="İş akışı ile ilgili notlar..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Link href="/workflows">
            <Button type="button" variant="secondary">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading}>
            <Save className="h-4 w-4" />
            {isLoading ? 'Başlatılıyor...' : 'İş Akışını Başlat'}
          </Button>
        </div>
      </form>
    </div>
  );
}
