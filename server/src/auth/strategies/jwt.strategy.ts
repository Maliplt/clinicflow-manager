import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../interfaces/auth.interface';
import { UsersService } from '../../users/users.service';

/**
 * JWT Access Token Strategy
 *
 * Bu strateji:
 * 1. Authorization header'dan Bearer token'ı çıkarır
 * 2. Token'ı doğrular (imza + expiry)
 * 3. Payload'dan kullanıcıyı bulur
 * 4. Request'e user objesini ekler
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const secret = configService.get<string>('jwt.secret');
    if (!secret) {
      throw new Error('JWT_SECRET is not defined');
    }
    
    super({
      // Token'ı Authorization header'dan al
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // Süresi dolmuş token'ları reddet
      ignoreExpiration: false,
      // Secret key
      secretOrKey: secret,
    });
  }

  /**
   * Token doğrulandıktan sonra çağrılır
   * Dönen değer request.user'a eklenir
   */
  async validate(payload: JwtPayload) {
    // Kullanıcının hala var olduğunu ve aktif olduğunu kontrol et
    const user = await this.usersService.findById(payload.sub);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Kullanıcı bulunamadı veya aktif değil');
    }

    // Request.user'a eklenecek obje
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}
