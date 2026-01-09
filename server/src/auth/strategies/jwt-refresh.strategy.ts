import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { JwtPayload } from '../interfaces/auth.interface';
import { UsersService } from '../../users/users.service';

/**
 * JWT Refresh Token Strategy
 *
 * Access token süresi dolduğunda yeni token almak için kullanılır
 * Refresh token farklı bir secret ile imzalanır
 */
@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const refreshSecret = configService.get<string>('jwt.refreshSecret');
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET is not defined');
    }
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: refreshSecret,
      // Request objesine erişim için
      passReqToCallback: true,
    } as any); // passReqToCallback type workaround
  }

  /**
   * Refresh token doğrulandıktan sonra çağrılır
   */
  async validate(req: Request, payload: JwtPayload) {
    // Header'dan refresh token'ı al
    const refreshToken = req.get('Authorization')?.replace('Bearer ', '');

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token bulunamadı');
    }

    // Veritabanındaki refresh token ile karşılaştır
    const isValid = await this.usersService.validateRefreshToken(
      payload.sub,
      refreshToken,
    );

    if (!isValid) {
      throw new UnauthorizedException('Geçersiz refresh token');
    }

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      refreshToken,
    };
  }
}
