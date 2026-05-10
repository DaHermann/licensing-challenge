import { Module } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { TenantController } from './tenant.controller';
import { PrismaModule } from '../prisma/prisma.module';

/**
 * Module des Teneants
 */
@Module({
  imports: [PrismaModule],
  controllers: [TenantController],  // ← Le contrôleur DOIT être ici
  providers: [TenantService],       // ← Le service DOIT être ici
  exports: [TenantService],
})
export class TenantModule {}