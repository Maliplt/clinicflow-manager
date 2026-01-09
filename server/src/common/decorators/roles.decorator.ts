import { SetMetadata } from '@nestjs/common';

/**
 * Kullanıcı rolleri enum'u
 * Sistemdeki tüm roller burada tanımlanır
 */
export enum Role {
  Admin = 'admin',
  Doctor = 'doctor',
  Secretary = 'secretary',
  TransportService = 'transport_service',      // Yolcu Hizmetleri
  PatientService = 'patient_service',          // Hasta Hizmetleri
  Nurse = 'nurse',                             // Hemşire
  Accounting = 'accounting',                   // Muhasebe
}

// Metadata key'i - guard tarafından kullanılır
export const ROLES_KEY = 'roles';

/**
 * Endpoint'e rol bazlı erişim kısıtlaması ekler
 *
 * Kullanım:
 * @Roles(Role.Admin)
 * @Roles(Role.Admin, Role.Doctor)
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
