import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';
import { Role } from '../common/decorators/roles.decorator';

async function bootstrap() {
  console.log('🌱 Starting database seeding...\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const testUsers = [
    {
      email: 'admin@clinicflow.com',
      password: 'Admin123!',
      fullName: 'Admin User',
      role: Role.Admin,
    },
    {
      email: 'doctor@clinicflow.com',
      password: 'Doctor123!',
      fullName: 'Dr. Ahmet Yılmaz',
      role: Role.Doctor,
    },
    {
      email: 'doctor2@clinicflow.com',
      password: 'Doctor123!',
      fullName: 'Dr. Ayşe Demir',
      role: Role.Doctor,
    },
    {
      email: 'secretary@clinicflow.com',
      password: 'Secretary123!',
      fullName: 'Fatma Kaya',
      role: Role.Secretary,
    },
  ];

  console.log('📝 Creating test users...\n');

  for (const userData of testUsers) {
    try {
      // Check if user already exists
      const existingUser = await usersService.findByEmail(userData.email);
      if (existingUser) {
        console.log(`⏭️  User ${userData.email} already exists, skipping...`);
        continue;
      }

      await usersService.create(userData);
      console.log(`✅ Created user: ${userData.email} (${userData.role})`);
    } catch (error: any) {
      if (error.code === 11000) {
        console.log(`⏭️  User ${userData.email} already exists, skipping...`);
      } else {
        console.error(`❌ Error creating user ${userData.email}:`, error.message);
      }
    }
  }

  console.log('\n✨ Database seeding completed!\n');
  console.log('Test Credentials:');
  console.log('─────────────────────────────────────────');
  console.log('Admin:     admin@clinicflow.com / Admin123!');
  console.log('Doctor 1:  doctor@clinicflow.com / Doctor123!');
  console.log('Doctor 2:  doctor2@clinicflow.com / Doctor123!');
  console.log('Secretary: secretary@clinicflow.com / Secretary123!');
  console.log('─────────────────────────────────────────\n');

  await app.close();
}

bootstrap();
