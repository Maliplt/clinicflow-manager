import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, Role } from '../../common/decorators/roles.decorator';

/**
 * Roles Guard
 *
 * Kullanıcının endpoint'e erişim için gerekli role sahip olup olmadığını kontrol eder
 * @Roles() decorator'ı ile birlikte kullanılır
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Endpoint'te tanımlı rolleri al
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Rol kısıtlaması yoksa erişime izin ver
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Request'ten kullanıcıyı al (JwtAuthGuard tarafından eklenir)
    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException('Kullanıcı bilgisi bulunamadı');
    }

    // Kullanıcının rolü gerekli rollerden biri mi?
    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException(
        'Bu işlem için yetkiniz bulunmamaktadır',
      );
    }

    return true;
  }
}
