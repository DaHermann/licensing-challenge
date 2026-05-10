
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { LicenseModule } from './license/license.module';
import { AppsModule } from './apps/apps.module';
import { JobsModule } from './jobs/jobs.module';
import { TenantModule } from './tenant/tenant.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'licensing_JWT_production_SSS98837RNJD',
      signOptions: {
        expiresIn: (process.env.JWT_EXPIRES_IN || '30d') as `${number}d` | number,
        issuer: 'licensing-api',
        audience: 'licensing-clients',
      },
    }),
    PrismaModule,
    RedisModule,
    AuthModule,
    LicenseModule,
    AppsModule,
    JobsModule,
    TenantModule
  ],
})
export class AppModule {}
