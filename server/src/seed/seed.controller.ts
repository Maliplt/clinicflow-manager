import { Controller, Post, Delete, UseGuards } from '@nestjs/common';
import { SeedService } from './seed.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';

@Controller('api/seed')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @Roles(Role.Admin)
  async seed() {
    await this.seedService.seed();
    return { message: 'Database seeded successfully!' };
  }

  @Delete()
  @Roles(Role.Admin)
  async clear() {
    await this.seedService.clear();
    return { message: 'Database cleared successfully!' };
  }
}
