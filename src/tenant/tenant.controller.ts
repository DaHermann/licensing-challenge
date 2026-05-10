import { Controller, Get, Post, Body, Param, Inject } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Controller('tenants')
export class TenantController {
  constructor(@Inject(TenantService) private tenantService: TenantService) {}

  @Post()
  async create(@Body() dto: CreateTenantDto) {
    const tenant = await this.tenantService.create(dto);
    return {
      message: 'Tenant created successfully',
      tenant,
    };
  }

  @Get()
  async findAll() {
    return this.tenantService.findAll();
  }

  @Get(':tenantId')
  async findByTenantId(@Param('tenantId') tenantId: string) {
    const tenant = await this.tenantService.findByTenantId(tenantId);
    return {
      tenant,
    };
  }
}
