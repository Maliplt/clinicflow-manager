import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';

/**
 * JWT Auth Guard
 *
 * Passport'un JWT stratejisini kullanarak token doğrulaması yapar
 * @Public() decorator'ı ile işaretlenmiş endpoint'leri atlar
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * Guard'ın aktif olup olmayacağını belirler
   */
  canActivate(context: ExecutionContext) {
    // @Public() decorator'ı varsa doğrulamayı atla
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Normal JWT doğrulamasını yap
    return super.canActivate(context);
  }
}
