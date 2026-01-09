'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { workflowService } from '@/services';
import { PatientWorkflow, Patient } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { 
  ArrowLeft, 
  CheckCircle2,
  Clock,
  User,
  Building2,
  Phone,
  Calendar,
  PlayCircle,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import { formatDateTime, formatDuration, getStatusDisplayName } from '@/lib/utils';

export default function WorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;

  const [workflow, setWorkflow] = useState<PatientWorkflow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWorkflow();
  }, [workflowId]);

  const fetchWorkflow = async () => {
    try {
      setIsLoading(true);
      const data = await workflowService.getPatientWorkflowById(workflowId);
      setWorkflow(data);
    } catch (error) {
      console.error('Error fetching workflow:', error);
      setError('İş akışı bulunamadı');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptStep = async (stepOrder: number) => {
    try {
      await workflowService.acceptStep(workflowId, stepOrder);
      fetchWorkflow();
    } catch (error) {
      console.error('Error accepting step:', error);
    }
  };

  const handleCompleteStep = async (stepOrder: number) => {
    try {
      await workflowService.completeStep(workflowId, stepOrder);
      fetchWorkflow();
    } catch (error) {
      console.error('Error completing step:', error);
    }
  };

  const getStepStatusConfig = (status: string) => {
    switch (status) {
      case 'completed':
        return { bgColor: 'bg-green-100', color: 'text-green-700', icon: CheckCircle2 };
      case 'in_progress':
        return { bgColor: 'bg-blue-100', color: 'text-blue-700', icon: PlayCircle };
      case 'skipped':
        return { bgColor: 'bg-gray-100', color: 'text-gray-500', icon: AlertTriangle };
      default:
        return { bgColor: 'bg-yellow-100', color: 'text-yellow-700', icon: Clock };
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !workflow) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/workflows">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900">İş Akışı Detayı</h1>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-red-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Hata</h3>
            <p className="text-gray-500">{error || 'İş akışı bulunamadı'}</p>
            <Link href="/workflows">
              <Button className="mt-4">Geri Dön</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const patient = workflow.patient as Patient;
  const workflowTemplate = workflow.workflow as any;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/workflows">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              İş Akışı Detayı
            </h1>
            <p className="text-gray-600 mt-1">
              {workflowTemplate?.name || 'İş Akışı'}
            </p>
          </div>
        </div>
        <Badge className={
          workflow.status === 'completed' ? 'bg-green-100 text-green-700' :
          workflow.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
          workflow.status === 'cancelled' ? 'bg-red-100 text-red-700' :
          'bg-yellow-100 text-yellow-700'
        }>
          {getStatusDisplayName(workflow.status)}
        </Badge>
      </div>

      {/* Patient Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Hasta Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-500">Ad Soyad</p>
              <p className="font-medium">{patient?.firstName} {patient?.lastName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">TC/Pasaport</p>
              <p className="font-medium">{patient?.identityNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Telefon</p>
              <p className="font-medium flex items-center gap-1">
                <Phone className="h-4 w-4" />
                {patient?.phone}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Başlangıç</p>
              <p className="font-medium flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {formatDateTime(workflow.createdAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Steps Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Akış Adımları</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workflow.steps.map((step, index) => {
              const config = getStepStatusConfig(step.status);
              const Icon = config.icon;
              const isCurrent = step.stepOrder === workflow.currentStepOrder;
              
              return (
                <div 
                  key={index}
                  className={`relative flex items-start gap-4 p-4 rounded-lg border-2 ${
                    isCurrent ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                >
                  {/* Status Icon */}
                  <div className={`p-2 rounded-full ${config.bgColor}`}>
                    <Icon className={`h-5 w-5 ${config.color}`} />
                  </div>

                  {/* Step Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{step.stepName}</h4>
                      <Badge className={`${config.bgColor} ${config.color} text-xs`}>
                        {getStatusDisplayName(step.status)}
                      </Badge>
                      {isCurrent && (
                        <Badge className="bg-blue-600 text-white text-xs">
                          Mevcut Adım
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                      {step.assignedTo && (
                        <span className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {typeof step.assignedTo === 'object' ? (step.assignedTo as any).fullName : 'Atandı'}
                        </span>
                      )}
                      {step.departmentId && (
                        <span className="flex items-center gap-1">
                          <Building2 className="h-4 w-4" />
                          {typeof step.departmentId === 'object' ? (step.departmentId as any).name : 'Departman'}
                        </span>
                      )}
                      {step.startedAt && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          Başladı: {formatDateTime(step.startedAt)}
                        </span>
                      )}
                      {step.completedAt && (
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4" />
                          Bitti: {formatDateTime(step.completedAt)}
                        </span>
                      )}
                      {step.actualDuration && step.actualDuration > 0 && (
                        <span>Süre: {formatDuration(step.actualDuration)}</span>
                      )}
                    </div>

                    {step.notes && (
                      <p className="mt-2 text-sm text-gray-600 bg-gray-100 p-2 rounded">
                        {step.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  {isCurrent && step.status !== 'completed' && (
                    <div className="flex gap-2">
                      {step.status === 'pending' && (
                        <Button size="sm" onClick={() => handleAcceptStep(step.stepOrder)}>
                          Kabul Et
                        </Button>
                      )}
                      {step.status === 'in_progress' && (
                        <Button size="sm" variant="success" onClick={() => handleCompleteStep(step.stepOrder)}>
                          <CheckCircle2 className="h-4 w-4" />
                          Tamamla
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Connector Line */}
                  {index < workflow.steps.length - 1 && (
                    <div className="absolute left-7 top-16 w-0.5 h-8 bg-gray-200" />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      {workflow.totalDuration && workflow.totalDuration > 0 && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Toplam Süre</span>
              <span className="font-semibold text-lg">{formatDuration(workflow.totalDuration)}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
