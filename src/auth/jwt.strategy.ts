import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

/**
 * Strategy JWT pour l'authentification et l'aytorisation
 */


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

/**
 * Injection JWT avec le Secret
 */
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

  /**
   * Funtion pour la validation du token
   * @param payload
   */
  async validate(payload: LicenseJwtPayload): Promise<LicenseRequest> {
    if (payload.status !== 'ACTIVE') {
      throw new UnauthorizedException(`Licence ${payload.status.toLowerCase()}. Opération bloquée.`);
    }

    const now = new Date();
    const validFrom = new Date(payload.validFrom);
    const validTo = new Date(payload.validTo);

    if (now < validFrom) {
      throw new UnauthorizedException(`Licence pas encore valide. Valide à partir du ${payload.validFrom}`);
    }

    if (now > validTo) {
      throw new UnauthorizedException(`Licence expirée depuis le ${payload.validTo}`);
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
