import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard Jwt pour la gestion de l'authentificationn et l'autorisation
 */
@Injectable()
export class LicenseGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('En-tête Authorization manquant. Attendu : Bearer <token>');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Format invalide. Utilisez : Bearer <token>');
    }

    return super.canActivate(context);
  }

  handleRequest(err: any, license: any, info: any, context: ExecutionContext) {
    if (err || !license) {
      throw err || new UnauthorizedException('Token de licence invalide');
    }
    const request = context.switchToHttp().getRequest();
    request.license = license;
    request.user = license;
    return license;
  }
}
