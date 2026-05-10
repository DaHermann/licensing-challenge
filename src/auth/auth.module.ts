import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { LicenseGuard } from './license.guard';

/**
 * Module d'Authentification
 */
@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
  providers: [JwtStrategy, LicenseGuard],
  exports: [LicenseGuard],
})
export class AuthModule {}
