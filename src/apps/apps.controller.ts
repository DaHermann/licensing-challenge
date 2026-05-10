import { Controller, Post, Get, Body, Req, UseGuards, Inject } from '@nestjs/common';
import { Request } from 'express';
import { AppsService } from './apps.service';
import { RegisterAppDto } from './dto/register-app.dto';
import { LicenseGuard } from '../auth/license.guard';
import { LicenseRequest } from '../auth/jwt.strategy';

/**
 * Controller des Apps
 */
@Controller('apps')
export class AppsController {
  constructor(@Inject(AppsService) private appsService: AppsService) {}

  /**
   * Route pour cree une Application,
   * @UseGuard authorise la creation sur la base d'un Toke
   * @param dto
   * @param req
   */
  @UseGuards(LicenseGuard)
  @Post('register')
  async register(
    @Body() dto: RegisterAppDto,
    @Req() req: Request & { license: LicenseRequest },
  ) {
    return this.appsService.register(dto, req.license);
  }

  /**
   * Route pour lister les Applications,
   * @UseGuard authorise la creation sur la base d'un Toke
   * @param req
   */
  @UseGuards(LicenseGuard)
  @Get()
  async list(@Req() req: Request & { license: LicenseRequest }) {
    return this.appsService.listByTenant(req.license);
  }
}
