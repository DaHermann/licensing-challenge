import { Controller, Get, Post, Body, Param, Inject } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

/**
 * Controller de Tenant de licence
 */
@Controller('tenants')
export class TenantController {
  constructor(@Inject(TenantService) private tenantService: TenantService) {}

  /**
   * route permettant de creer un ta]enant
   * @param dto
   */
  @Post()
  async create(@Body() dto: CreateTenantDto) {
    const tenant = await this.tenantService.create(dto);
    return {
      message: 'Tenant créé avec succès',
      tenant,
    };
  }

  /**
   * Route permettant d'obetinr tous les tenants
   */
  @Get()
  async findAll() {
    return this.tenantService.findAll();
  }

  /**
   * Route permettant d'obtenir id tenant par son ID
   */
  @Get(':tenantId')
  async findByTenantId(@Param('tenantId') tenantId: string) {
    const tenant = await this.tenantService.findByTenantId(tenantId);
    return {
      tenant,
    };
  }
}
