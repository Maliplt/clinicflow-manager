'use client';

import { useState, useEffect } from 'react';
import { workflowService, patientService } from '@/services';
import { PatientWorkflow, Patient, PatientStatus } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { 
  Truck, 
  Plane, 
  MapPin, 
  Phone, 
  Clock, 
  CheckCircle2,
  User,
  Navigation,
  AlertCircle,
  Calendar,
  RefreshCw,
  Users,
  ArrowRight,
  Building2,
  Hotel
} from 'lucide-react';
import { formatDateTime, getPatientStatusDisplayName, formatDuration } from '@/lib/utils';
import Link from 'next/link';

interface TransportStats {
  atAirport: number;
  inTransit: number;
  atHospital: number;
  atHotel: number;
}

export default function TransportPage() {
  const [assignedWorkflows, setAssignedWorkflows] = useState<PatientWorkflow[]>([]);
  const [allPatients, setAllPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'airport' | 'transit' | 'hospital' | 'hotel'>('airport');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [workflowsRes, patientsRes] = await Promise.all([
        workflowService.getMyAssignedWorkflows({ limit: 50 }),
        patientService.getAll({ limit: 100 }),
      ]);
      setAssignedWorkflows(workflowsRes.items);
      setAllPatients(patientsRes.items);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const stats: TransportStats = {
    atAirport: allPatients.filter(p => p.status === PatientStatus.AtAirport).length,
    inTransit: allPatients.filter(p => p.status === PatientStatus.InTransit).length,
    atHospital: allPatients.filter(p => p.status === PatientStatus.AtHospital).length,
    atHotel: allPatients.filter(p => p.status === PatientStatus.AtHotel).length,
  };

  const filteredPatients = allPatients.filter(p => {
    switch (activeTab) {
      case 'airport': return p.status === PatientStatus.AtAirport;
      case 'transit': return p.status === PatientStatus.InTransit;
      case 'hospital': return p.status === PatientStatus.AtHospital;
      case 'hotel': return p.status === PatientStatus.AtHotel;
      default: return false;
    }
  });

  const handleAcceptStep = async (workflowId: string, stepOrder: number) => {
    try {
      await workflowService.acceptStep(workflowId, stepOrder);
      fetchData();
    } catch (error) {
      console.error('Error accepting step:', error);
    }
  };

  const handleCompleteStep = async (workflowId: string, stepOrder: number) => {
    try {
      await workflowService.completeStep(workflowId, stepOrder);
      fetchData();
    } catch (error) {
      console.error('Error completing step:', error);
    }
  };

  const tabConfig = [
    { key: 'airport' as const, label: 'Havalimanı', icon: Plane, count: stats.atAirport, color: 'blue' },
    { key: 'transit' as const, label: 'Yolda', icon: Truck, count: stats.inTransit, color: 'yellow' },
    { key: 'hospital' as const, label: 'Hastane', icon: Building2, count: stats.atHospital, color: 'green' },
    { key: 'hotel' as const, label: 'Otel', icon: Hotel, count: stats.atHotel, color: 'purple' },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Truck className="h-7 w-7 text-blue-600" />
            Yolcu Hizmetleri
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Hasta transferlerini yönetin ve takip edin</p>
        </div>
        <Button onClick={fetchData} variant="secondary">
          <RefreshCw className="h-4 w-4" />
          Yenile
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {tabConfig.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`text-left transition-all ${
              activeTab === tab.key ? 'ring-2 ring-blue-500 ring-offset-2' : ''
            }`}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-${tab.color}-100 dark:bg-${tab.color}-900/30`}>
                    <tab.icon className={`h-5 w-5 text-${tab.color}-600 dark:text-${tab.color}-400`} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{tab.label}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{tab.count}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {/* Patients Table */}
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2">
            {activeTab === 'airport' && <Plane className="h-5 w-5" />}
            {activeTab === 'transit' && <Truck className="h-5 w-5" />}
            {activeTab === 'hospital' && <Building2 className="h-5 w-5" />}
            {activeTab === 'hotel' && <Hotel className="h-5 w-5" />}
            {tabConfig.find(t => t.key === activeTab)?.label} ({filteredPatients.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {filteredPatients.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Users className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p>Bu kategoride hasta bulunmuyor</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Hasta</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">İletişim</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Uçuş Bilgisi</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Konaklama</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Konum</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredPatients.map((patient) => (
                    <tr key={patient._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">
                              {patient.firstName?.[0]}{patient.lastName?.[0]}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {patient.firstName} {patient.lastName}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {patient.identityNumber || patient.passportNumber}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm">
                          <div className="flex items-center gap-1 text-gray-900 dark:text-white">
                            <Phone className="h-3 w-3" />
                            {patient.phone}
                          </div>
                          {patient.nationality && (
                            <p className="text-gray-500 dark:text-gray-400">{patient.nationality}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {patient.arrivalFlight ? (
                          <div className="text-sm">
                            <div className="flex items-center gap-2">
                              <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                {patient.arrivalFlight.flightNumber || 'N/A'}
                              </Badge>
                              {patient.arrivalFlight.airline && (
                                <span className="text-gray-500 dark:text-gray-400">{patient.arrivalFlight.airline}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 mt-1 text-gray-600 dark:text-gray-300">
                              <span className="font-medium">{patient.arrivalFlight.departureAirport || patient.arrivalFlight.departureCity || '?'}</span>
                              <ArrowRight className="h-3 w-3" />
                              <span className="font-medium">{patient.arrivalFlight.arrivalAirport || patient.arrivalFlight.arrivalCity || 'IST'}</span>
                            </div>
                            {patient.arrivalFlight.arrivalTime && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                <Clock className="h-3 w-3 inline mr-1" />
                                {formatDateTime(patient.arrivalFlight.arrivalTime)}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {patient.hotel ? (
                          <div className="text-sm">
                            <p className="font-medium text-gray-900 dark:text-white">{patient.hotel.name}</p>
                            {patient.hotel.roomNumber && (
                              <p className="text-gray-500 dark:text-gray-400">Oda: {patient.hotel.roomNumber}</p>
                            )}
                            {patient.hotel.checkIn && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Giriş: {new Date(patient.hotel.checkIn).toLocaleDateString('tr-TR')}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm">
                          <Badge className={`
                            ${patient.status === PatientStatus.AtAirport ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : ''}
                            ${patient.status === PatientStatus.InTransit ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : ''}
                            ${patient.status === PatientStatus.AtHospital ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : ''}
                            ${patient.status === PatientStatus.AtHotel ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : ''}
                          `}>
                            {getPatientStatusDisplayName(patient.status)}
                          </Badge>
                          {patient.currentLocation && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {patient.currentLocation}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Link href={`/patients/${patient._id}`}>
                          <Button size="sm" variant="secondary">
                            Detay
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assigned Tasks */}
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2">
            <Navigation className="h-5 w-5" />
            Atanan Transfer Görevleri ({assignedWorkflows.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {assignedWorkflows.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Truck className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p>Atanmış transfer görevi yok</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {assignedWorkflows.map((wf) => {
                const patient = wf.patient as any;
                const currentStep = wf.steps.find(s => s.stepOrder === wf.currentStepOrder);
                
                return (
                  <div key={wf._id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 dark:text-blue-400 font-medium">
                            {patient?.firstName?.[0]}{patient?.lastName?.[0]}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {patient?.firstName} {patient?.lastName}
                          </h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{patient?.phone}</p>
                          {currentStep && (
                            <div className="mt-2">
                              <Badge className={
                                currentStep.status === 'in_progress' 
                                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' 
                                  : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                              }>
                                {currentStep.stepName}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        {currentStep?.status === 'pending' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleAcceptStep(wf._id, currentStep.stepOrder)}
                          >
                            Kabul Et
                          </Button>
                        )}
                        {currentStep?.status === 'in_progress' && (
                          <Button 
                            size="sm"
                            variant="success"
                            onClick={() => handleCompleteStep(wf._id, currentStep.stepOrder)}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Tamamla
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
