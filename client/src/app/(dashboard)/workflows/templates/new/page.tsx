'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { workflowService } from '@/services';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from '@/components/ui';
import { ArrowLeft, Save, Plus, Trash2, GripVertical } from 'lucide-react';
import Link from 'next/link';
import { WorkflowStep } from '@/types';

export default function NewWorkflowTemplatePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    color: '#3B82F6',
    isActive: true,
  });

  const [steps, setSteps] = useState<WorkflowStep[]>([
    { order: 1, name: '', departmentId: '', isRequired: true },
  ]);

  const handleAddStep = () => {
    setSteps([
      ...steps,
      { 
        order: steps.length + 1, 
        name: '', 
        departmentId: '', 
        isRequired: true 
      },
    ]);
  };

  const handleRemoveStep = (index: number) => {
    if (steps.length <= 1) return;
    const newSteps = steps.filter((_, i) => i !== index);
    // Reorder steps
    newSteps.forEach((step, i) => {
      step.order = i + 1;
    });
    setSteps(newSteps);
  };

  const handleStepChange = (index: number, field: keyof WorkflowStep, value: any) => {
    const newSteps = [...steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setSteps(newSteps);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.code) {
      setError('Ad ve kod alanları zorunludur');
      return;
    }
    
    if (steps.some(s => !s.name)) {
      setError('Tüm adımların adı doldurulmalıdır');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await workflowService.create({
        ...formData,
        steps,
      });
      router.push('/workflows/templates');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Şablon oluşturulurken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/workflows/templates">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Yeni İş Akışı Şablonu</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Yeni bir hasta akış şablonu oluşturun</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="dark:text-white">Temel Bilgiler</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Şablon Adı *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Örn: Ameliyat Süreci"
                  required
                />
              </div>
              <div>
                <Label htmlFor="code">Şablon Kodu *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="Örn: SURGERY"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Açıklama</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                placeholder="Şablon hakkında açıklama..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="color">Renk</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    id="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="h-10 w-16 rounded border cursor-pointer"
                  />
                  <span className="text-sm text-gray-500 dark:text-gray-400">{formData.color}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="isActive" className="mb-0">Aktif</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Steps */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="dark:text-white">Adımlar</CardTitle>
            <Button type="button" variant="secondary" size="sm" onClick={handleAddStep}>
              <Plus className="h-4 w-4" />
              Adım Ekle
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-4 border dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800"
                >
                  <div className="flex items-center gap-2 pt-2">
                    <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
                    <span className="h-6 w-6 flex items-center justify-center bg-blue-600 text-white text-sm font-medium rounded-full">
                      {step.order}
                    </span>
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    <div>
                      <Label>Adım Adı *</Label>
                      <Input
                        value={step.name}
                        onChange={(e) => handleStepChange(index, 'name', e.target.value)}
                        placeholder="Örn: Hasta Karşılama"
                      />
                    </div>
                    <div>
                      <Label>Açıklama</Label>
                      <Input
                        value={step.description || ''}
                        onChange={(e) => handleStepChange(index, 'description', e.target.value)}
                        placeholder="Adım açıklaması"
                      />
                    </div>
                    <div>
                      <Label>Tahmini Süre (dk)</Label>
                      <Input
                        type="number"
                        value={step.estimatedDuration || ''}
                        onChange={(e) => handleStepChange(index, 'estimatedDuration', parseInt(e.target.value) || undefined)}
                        placeholder="30"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-6">
                      <input
                        type="checkbox"
                        id={`required-${index}`}
                        checked={step.isRequired ?? true}
                        onChange={(e) => handleStepChange(index, 'isRequired', e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <Label htmlFor={`required-${index}`} className="mb-0">Zorunlu</Label>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveStep(index)}
                    disabled={steps.length <= 1}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Link href="/workflows/templates">
            <Button type="button" variant="secondary">
              İptal
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading}>
            <Save className="h-4 w-4" />
            {isLoading ? 'Kaydediliyor...' : 'Şablonu Kaydet'}
          </Button>
        </div>
      </form>
    </div>
  );
}
