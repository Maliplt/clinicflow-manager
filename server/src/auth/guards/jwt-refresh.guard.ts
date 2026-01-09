import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JWT Refresh Guard
 * Refresh token endpoint'inde kullanılır
 */
@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {}
