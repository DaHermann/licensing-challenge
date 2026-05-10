import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';

/**
 * Module de Job
 */
@Module({
  imports: [PrismaModule, RedisModule],
  controllers: [JobsController],
  providers: [JobsService],
})
export class JobsModule {}
