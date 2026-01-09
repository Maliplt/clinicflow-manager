import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // Uygulama oluştur
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // Config service'i al
  const configService = app.get(ConfigService);
  const port = configService.get<number>('port') || 4000;
  const nodeEnv = configService.get<string>('nodeEnv') || 'development';

  // CORS ayarları
  const corsOrigins = configService.get<string[]>('cors.origins') || [
    'http://localhost:3000',
  ];
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  // Global validation pipe
  // Tüm DTO'lar için otomatik doğrulama yapar
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // DTO'da tanımlı olmayan alanları sil
      forbidNonWhitelisted: false, // Query'de birden fazla DTO kullanımına izin ver
      transform: true, // Otomatik tip dönüşümü
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger dokümantasyonu
  if (nodeEnv !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('ClinicFlow Manager API')
      .setDescription(
        `
        ## Klinik Yönetim Sistemi REST API
        
        Bu API, ClinicFlow Manager uygulaması için backend servislerini sağlar.
        
        ### Özellikler:
        - 🔐 JWT tabanlı kimlik doğrulama
        - 👥 Rol bazlı yetkilendirme (Admin, Doctor, Secretary)
        - 📅 Randevu yönetimi
        - 👨‍⚕️ Hasta kayıtları
        - ✅ Görev yönetimi
        - 🔔 Bildirim sistemi
        
        ### Kimlik Doğrulama:
        API'ye erişmek için önce \`/api/auth/login\` endpoint'inden token alın.
        Ardından tüm isteklerde \`Authorization: Bearer <token>\` header'ı kullanın.
      `,
      )
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('Health', 'Sağlık kontrol endpoint\'leri')
      .addTag('Authentication', 'Kimlik doğrulama işlemleri')
      .addTag('Users', 'Kullanıcı yönetimi')
      .addTag('Patients', 'Hasta kayıtları')
      .addTag('Appointments', 'Randevu yönetimi')
      .addTag('Tasks', 'Görev yönetimi')
      .addTag('Notifications', 'Bildirim sistemi')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'method',
      },
    });

    logger.log(`📚 Swagger documentation available at /api/docs`);
  }

  // Uygulamayı başlat
  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}`);
  logger.log(`📝 Environment: ${nodeEnv}`);
}

bootstrap();

