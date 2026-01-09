import { Role } from '../../common/decorators/roles.decorator';

/**
 * JWT payload içeriği
 * Token içinde saklanacak kullanıcı bilgileri
 */
export interface JwtPayload {
  sub: string; // User ID
  email: string;
  role: Role;
  impersonatedBy?: string; // Taklit eden admin ID'si
}

/**
 * Token çifti
 */
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/**
 * Login response tipi
 */
export interface AuthResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: Role;
    avatar: string;
  };
  tokens: TokenPair;
  impersonating?: boolean;
  originalAdminId?: string;
}
