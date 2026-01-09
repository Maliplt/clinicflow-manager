import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from './common/decorators/public.decorator';

/**
 * Health Check Controller
 * Uygulamanın çalışıp çalışmadığını kontrol etmek için kullanılır
 * Docker health check ve load balancer'lar için gerekli
 */
@ApiTags('Health')
@Controller()
export class HealthController {
  @Public()
  @Get()
  @ApiOperation({ summary: 'API Root' })
  root() {
    return {
      name: 'ClinicFlow Manager API',
      version: '1.0.0',
      status: 'running',
      docs: '/api/docs',
    };
  }

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Health Check' })
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Public()
  @Get('api/health')
  @ApiOperation({ summary: 'API Health Check' })
  apiHealthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
