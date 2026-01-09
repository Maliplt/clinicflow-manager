'use client';

import { useAuthStore } from '@/stores/auth.store';
import { Button } from '@/components/ui';
import { UserX, AlertTriangle } from 'lucide-react';

export function ImpersonateBanner() {
  const { isImpersonating, user, stopImpersonate } = useAuthStore();

  if (!isImpersonating) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-white py-2 px-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5" />
          <span className="font-medium">
            Taklit Oturumu: <strong>{user?.fullName}</strong> olarak görüntülüyorsunuz
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={stopImpersonate}
          className="bg-white text-amber-600 border-white hover:bg-amber-50"
        >
          <UserX className="h-4 w-4" />
          Oturumu Sonlandır
        </Button>
      </div>
    </div>
  );
}
