import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Request'ten mevcut kullanıcı bilgisini çeker
 * JWT stratejisi tarafından eklenen user objesine erişim sağlar
 *
 * Kullanım:
 * @CurrentUser() user: User
 * @CurrentUser('email') email: string
 */
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    // Eğer spesifik bir property istendiyse sadece onu döndür
    return data ? user?.[data] : user;
  },
);
