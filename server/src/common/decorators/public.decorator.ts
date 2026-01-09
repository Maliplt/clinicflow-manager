import { SetMetadata } from '@nestjs/common';

// Metadata key'i - guard tarafından kullanılır
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Endpoint'i public yapar (JWT doğrulaması gerekmez)
 * Varsayılan olarak tüm endpointler protected'dır
 *
 * Kullanım:
 * @Public()
 * @Get('health')
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
