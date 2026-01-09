import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes with clsx
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format date to Turkish locale
 */
export function formatDate(date: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions): string {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('tr-TR', options || {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '-';
  }
}

/**
 * Format date with time to Turkish locale
 */
export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

/**
 * Format time only
 */
export function formatTime(date: string | Date | null | undefined): string {
  if (!date) return '-';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

/**
 * Get initials from full name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Delay function for async operations
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calculate age from birth date
 */
export function calculateAge(birthDate: string | Date): number {
  const today = new Date();
  const birth = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

/**
 * Format phone number
 */
export function formatPhone(phone: string): string {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '');
  
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  
  return phone;
}

/**
 * Get status badge color
 */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    // Appointment statuses
    scheduled: 'bg-blue-100 text-blue-800',
    confirmed: 'bg-green-100 text-green-800',
    'in-progress': 'bg-yellow-100 text-yellow-800',
    completed: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800',
    'no-show': 'bg-orange-100 text-orange-800',
    // Task statuses
    pending: 'bg-yellow-100 text-yellow-800',
    // Task priorities
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-blue-100 text-blue-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800',
  };
  
  return colors[status] || 'bg-gray-100 text-gray-800';
}

/**
 * Get role display name in Turkish
 */
export function getRoleDisplayName(role: string): string {
  const roles: Record<string, string> = {
    admin: 'Yönetici',
    doctor: 'Doktor',
    secretary: 'Sekreter',
    transport_service: 'Yolcu Hizmetleri',
    patient_service: 'Hasta Hizmetleri',
    nurse: 'Hemşire',
    accounting: 'Muhasebe',
  };
  
  return roles[role] || role;
}

/**
 * Get status display name in Turkish
 */
export function getStatusDisplayName(status: string): string {
  const statuses: Record<string, string> = {
    scheduled: 'Planlandı',
    confirmed: 'Onaylandı',
    'in-progress': 'Devam Ediyor',
    in_progress: 'Devam Ediyor',
    completed: 'Tamamlandı',
    cancelled: 'İptal Edildi',
    'no-show': 'Gelmedi',
    pending: 'Beklemede',
    on_hold: 'Bekletiliyor',
    skipped: 'Atlandı',
  };
  
  return statuses[status] || status;
}

/**
 * Get patient status display name in Turkish
 */
export function getPatientStatusDisplayName(status: string): string {
  const statuses: Record<string, string> = {
    at_airport: 'Havalimanında',
    in_transit: 'Yolda',
    at_hospital: 'Hastanede',
    in_examination: 'Muayenede',
    in_operation: 'Operasyonda',
    in_recovery: 'İyileşmede',
    discharged: 'Taburcu',
    at_hotel: 'Otelde',
    departed: 'Ayrıldı',
  };
  
  return statuses[status] || status;
}

/**
 * Format duration in minutes to human readable
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} dk`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${hours} saat`;
  }
  return `${hours} saat ${mins} dk`;
}
/**
 * Get task type display name in Turkish
 */
export function getTaskTypeDisplayName(type: string): string {
  const types: Record<string, string> = {
    patient_transfer: 'Hasta Transferi',
    patient_pickup: 'Hasta Karşılama',
    patient_registration: 'Hasta Kayıt',
    examination: 'Muayene',
    operation: 'Operasyon',
    accounting: 'Muhasebe',
    documentation: 'Dokümantasyon',
    general: 'Genel',
    followup: 'Takip',
  };
  
  return types[type] || type;
}

/**
 * Get task status display name in Turkish
 */
export function getTaskStatusDisplayName(status: string): string {
  const statuses: Record<string, string> = {
    todo: 'Bekliyor',
    in_progress: 'Devam Ediyor',
    waiting_approval: 'Onay Bekliyor',
    completed: 'Tamamlandı',
    cancelled: 'İptal Edildi',
    transferred: 'Transfer Edildi',
  };
  
  return statuses[status] || status;
}

/**
 * Get task priority display name in Turkish
 */
export function getTaskPriorityDisplayName(priority: string): string {
  const priorities: Record<string, string> = {
    low: 'Düşük',
    medium: 'Normal',
    high: 'Yüksek',
    urgent: 'Acil',
  };
  
  return priorities[priority] || priority;
}