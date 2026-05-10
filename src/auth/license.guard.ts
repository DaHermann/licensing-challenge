import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class LicenseGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Authorization header missing. Expected: Bearer <token>');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Invalid format. Use: Bearer <token>');
    }

    return super.canActivate(context);
  }

  handleRequest(err: any, license: any, info: any, context: ExecutionContext) {
    if (err || !license) {
      throw err || new UnauthorizedException('Invalid license token');
    }
    const request = context.switchToHttp().getRequest();
    request.license = license;
    request.user = license;
    return license;
  }
}
