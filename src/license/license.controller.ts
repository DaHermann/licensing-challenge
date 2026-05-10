import { Controller, Post, Get, Patch, Param, Body, Query, Inject } from '@nestjs/common';
import { LicenseService } from './license.service';
import { CreateLicenseDto } from './dto/create-license.dto';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Controller de requetes Licence
 */
@Controller('licenses')
export class LicenseController {
  constructor(@Inject(LicenseService) private licenseService: LicenseService) {}

  /**
   * Route pour Creer une Licenec
   * @param dto
   */
  @Post()
  async create(@Body() dto: CreateLicenseDto) {
    return await this.licenseService.create(dto);
  }

  /**
   * Route pour Trouver une Licence
   * @param tenantId
   */
  @Get()
  async findByTenant(@Query('tenantId') tenantId: string) {
    return this.licenseService.findByTenant(tenantId);
  }

  /**
   * Route pour revoker une Licence
   * @param id
   */
  @Patch(':id/revoke')
  async revoke(@Param('id') id: string) {
    return this.licenseService.revoke(id);
  }
}
