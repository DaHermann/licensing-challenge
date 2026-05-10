import { Controller, Post, Get, Patch, Param, Body, Query, Inject } from '@nestjs/common';
import { LicenseService } from './license.service';
import { CreateLicenseDto } from './dto/create-license.dto';
import { PrismaService } from '../prisma/prisma.service';

@Controller('licenses')
export class LicenseController {
  constructor(@Inject(LicenseService) private licenseService: LicenseService) {}


  @Post()
  async create(@Body() dto: CreateLicenseDto) {
    return await this.licenseService.create(dto);
  }

  @Get()
  async findByTenant(@Query('tenantId') tenantId: string) {
    return this.licenseService.findByTenant(tenantId);
  }

  @Patch(':id/revoke')
  async revoke(@Param('id') id: string) {
    return this.licenseService.revoke(id);
  }
}
