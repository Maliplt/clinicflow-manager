'use client';

import { useState, useEffect } from 'react';
import { workflowService } from '@/services';
import { Workflow } from '@/types';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { 
  Plus, 
  Edit, 
  Trash2, 
  GitBranch,
  CheckCircle2,
  XCircle,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

export default function WorkflowTemplatesPage() {
  const [templates, setTemplates] = useState<Workflow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setIsLoading(true);
      const response = await workflowService.getAll({ limit: 100 });
      setTemplates(response.items);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu şablonu silmek istediğinize emin misiniz?')) return;
    
    try {
      await workflowService.delete(id);
      fetchTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
            <GitBranch className="h-7 w-7 text-blue-600" />
            İş Akışı Şablonları
          </h1>
          <p className="text-gray-600 mt-1">Hasta akış süreçlerini yönetin</p>
        </div>
        <Link href="/workflows/templates/new">
          <Button>
            <Plus className="h-4 w-4" />
            Yeni Şablon
          </Button>
        </Link>
      </div>

      {/* Templates Grid */}
      {templates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <GitBranch className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Şablon bulunamadı
            </h3>
            <p className="text-gray-500 mb-4">
              Henüz iş akışı şablonu oluşturulmamış.
            </p>
            <Link href="/workflows/templates/new">
              <Button>
                <Plus className="h-4 w-4" />
                İlk Şablonu Oluştur
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <Card key={template._id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="h-10 w-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: template.color ? `${template.color}20` : '#e5e7eb' }}
                    >
                      <GitBranch 
                        className="h-5 w-5" 
                        style={{ color: template.color || '#6b7280' }}
                      />
                    </div>
                    <div>
                      <CardTitle className="text-base">{template.name}</CardTitle>
                      <p className="text-sm text-gray-500">{template.code}</p>
                    </div>
                  </div>
                  <Badge className={template.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                    {template.isActive ? 'Aktif' : 'Pasif'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {template.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {template.description}
                  </p>
                )}

                {/* Steps Preview */}
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">Adımlar ({template.steps?.length || 0})</p>
                  <div className="flex flex-wrap items-center gap-1">
                    {template.steps?.slice(0, 4).map((step, idx) => (
                      <div key={idx} className="flex items-center">
                        <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                          {step.name}
                        </span>
                        {idx < Math.min(template.steps!.length - 1, 3) && (
                          <ArrowRight className="h-3 w-3 text-gray-400 mx-1" />
                        )}
                      </div>
                    ))}
                    {template.steps && template.steps.length > 4 && (
                      <span className="text-xs text-gray-500">+{template.steps.length - 4}</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link href={`/workflows/templates/${template._id}`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      <Edit className="h-4 w-4" />
                      Düzenle
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDelete(template._id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
