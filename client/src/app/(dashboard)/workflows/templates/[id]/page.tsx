'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { workflowService } from '@/services';
import { Workflow } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Badge } from '@/components/ui';
import { 
  ArrowLeft, 
  Save, 
  GitBranch,
  Plus,
  Trash2,
  GripVertical,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';

interface WorkflowStep {
  order: number;
  name: string;
  departmentId: string;
  estimatedDuration: number;
  isRequired: boolean;
}

export default function EditWorkflowPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;
  const isNew = workflowId === 'new';

  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    color: '#3B82F6',
    isActive: true,
    isDefault: false,
  });

  const [steps, setSteps] = useState<WorkflowStep[]>([]);

  useEffect(() => {
    if (!isNew) {
      fetchWorkflow();
    }
  }, [workflowId, isNew]);

  const fetchWorkflow = async () => {
    try {
      setIsLoading(true);
      const workflow = await workflowService.getById(workflowId);
      setFormData({
        name: workflow.name,
        code: workflow.code,
        description: workflow.description || '',
        color: workflow.color || '#3B82F6',
        isActive: workflow.isActive,
        isDefault: workflow.isDefault || false,
      });
      setSteps(workflow.steps?.map((s, idx) => ({
        order: s.order || idx + 1,
        name: s.name,
        departmentId: typeof s.departmentId === 'string' ? s.departmentId : (s.departmentId as any)?._id || '',
        estimatedDuration: s.estimatedDuration || 30,
        isRequired: s.isRequired !== false,
      })) || []);
    } catch (error) {
      console.error('Error fetching workflow:', error);
      setError('İş akışı yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const addStep = () => {
    setSteps(prev => [...prev, {
      order: prev.length + 1,
      name: '',
      departmentId: '',
      estimatedDuration: 30,
      isRequired: true,
    }]);
  };

  const removeStep = (index: number) => {
    setSteps(prev => prev.filter((_, i) => i !== index).map((s, i) => ({ ...s, order: i + 1 })));
  };

  const updateStep = (index: number, field: keyof WorkflowStep, value: any) => {
    setSteps(prev => prev.map((s, i) => i === index ? { ...s, [field]: value } : s));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const data = {
        ...formData,
        steps: steps.map(s => ({
          ...s,
          order: s.order,
        })),
      };

      if (isNew) {
        await workflowService.create(data as any);
      } else {
        await workflowService.update(workflowId, data as any);
      }
      router.push('/workflows/templates');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Kaydetme sırasında hata oluştu');
    } finally {
      setIsSaving(false);
    }
  };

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
      <div className="flex items-center gap-4">
        <Link href="/workflows/templates">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {isNew ? 'Yeni İş Akışı Şablonu' : 'İş Akışı Düzenle'}
          </h1>
          <p className="text-gray-600 mt-1">Şablon bilgilerini düzenleyin</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-5 w-5" />
              Temel Bilgiler
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Şablon Adı *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Örn: Standart Hasta Akışı"
                required
              />
            </div>
            <div>
              <Label htmlFor="code">Kod *</Label>
              <Input
                id="code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="Örn: STANDARD_FLOW"
                required
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="description">Açıklama</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Bu akış şablonunun açıklaması..."
              />
            </div>
            <div>
              <Label htmlFor="color">Renk</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  id="color"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  className="h-10 w-20 rounded border border-gray-300"
                />
                <Input
                  value={formData.color}
                  onChange={handleChange}
                  name="color"
                  className="flex-1"
                />
              </div>
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span>Aktif</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span>Varsayılan</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Steps */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Akış Adımları</CardTitle>
              <Button type="button" variant="secondary" size="sm" onClick={addStep}>
                <Plus className="h-4 w-4" />
                Adım Ekle
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {steps.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>Henüz adım eklenmedi</p>
                <Button type="button" variant="secondary" className="mt-2" onClick={addStep}>
                  <Plus className="h-4 w-4" />
                  İlk Adımı Ekle
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {steps.map((step, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <GripVertical className="h-5 w-5 text-gray-400" />
                    <Badge className="bg-blue-100 text-blue-700">{step.order}</Badge>
                    <Input
                      value={step.name}
                      onChange={(e) => updateStep(index, 'name', e.target.value)}
                      placeholder="Adım adı"
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      value={step.estimatedDuration}
                      onChange={(e) => updateStep(index, 'estimatedDuration', parseInt(e.target.value))}
                      className="w-24"
                      min={1}
                    />
                    <span className="text-sm text-gray-500">dk</span>
                    <label className="flex items-center gap-1 text-sm">
                      <input
                        type="checkbox"
                        checked={step.isRequired}
                        onChange={(e) => updateStep(index, 'isRequired', e.target.checked)}
                        className="h-4 w-4"
                      />
                      Zorunlu
                    </label>
                    <Button 
                      type="button"
                      variant="ghost" 
                      size="sm"
                      onClick={() => removeStep(index)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <Link href="/workflows/templates">
            <Button type="button" variant="secondary">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isSaving}>
            <Save className="h-4 w-4" />
            {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </div>
      </form>
    </div>
  );
}
