import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

// Config
import { configuration } from './config';

// Common
import {
  HttpExceptionFilter,
  AllExceptionsFilter,
} from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

// Feature Modules
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PatientsModule } from './patients/patients.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { TasksModule } from './tasks/tasks.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DepartmentsModule } from './departments/departments.module';
import { EmployeesModule } from './employees/employees.module';
import { WorkflowsModule } from './workflows/workflows.module';
import { ActivityLogsModule } from './modules/activity-logs/activity-logs.module';
import { SeedModule } from './seed/seed.module';

// Guards
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';

// Controllers
import { HealthController } from './health.controller';

@Module({
  imports: [
    // Konfigürasyon modülü - tüm modüllerden önce yüklenmeli
    ConfigModule.forRoot({
      isGlobal: true, // Tüm modüllerde erişilebilir
      load: [configuration],
      envFilePath: ['.env.local', '.env'],
    }),

    // MongoDB bağlantısı
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
      }),
    }),

    // Feature Modules
    AuthModule,
    UsersModule,
    PatientsModule,
    AppointmentsModule,
    TasksModule,
    NotificationsModule,
    DashboardModule,
    DepartmentsModule,
    EmployeesModule,
    WorkflowsModule,
    ActivityLogsModule,
    SeedModule,
  ],
  controllers: [HealthController],
  providers: [
    // Global Exception Filters
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },

    // Global Interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },

    // Global Guards - varsayılan olarak tüm route'lar protected
    // @Public() decorator ile bypass edilebilir
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}

