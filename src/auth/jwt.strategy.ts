import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface LicenseJwtPayload {
  sub: string;
  tenantId: string;
  maxApps: number;
  maxExecutionsPer24h: number;
  validFrom: string;
  validTo: string;
  status: string;
  iat: number;
  exp: number;
}

export interface LicenseRequest {
  tenantId: string;
  maxApps: number;
  maxExecutionsPer24h: number;
  validFrom: Date;
  validTo: Date;
  status: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    const secret = process.env.JWT_SECRET || 'licensing_JWT_production_SSS98837RNJD';
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: secret,
      issuer: 'licensing-api',
      audience: 'licensing-clients',
    });
  }

  async validate(payload: LicenseJwtPayload): Promise<LicenseRequest> {
    if (payload.status !== 'ACTIVE') {
      throw new UnauthorizedException(`License ${payload.status.toLowerCase()}. Operation blocked.`);
    }

    const now = new Date();
    const validFrom = new Date(payload.validFrom);
    const validTo = new Date(payload.validTo);

    if (now < validFrom) {
      throw new UnauthorizedException(`License not yet valid. Valid from ${payload.validFrom}`);
    }

    if (now > validTo) {
      throw new UnauthorizedException(`License expired since ${payload.validTo}`);
    }

    return {
      tenantId: payload.tenantId,
      maxApps: payload.maxApps,
      maxExecutionsPer24h: payload.maxExecutionsPer24h,
      validFrom,
      validTo,
      status: payload.status,
    };
  }
}
