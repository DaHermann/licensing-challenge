import { Injectable, NotFoundException, Inject  } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

/**
 * Service des Tenant
 */
@Injectable()
export class TenantService {
  constructor(@Inject(PrismaService) private prisma: PrismaService){}

  /**
   * Fonction pour la recation des Tenants
   * @param dto
   */
  async create(dto: CreateTenantDto) {
    const tenant = await this.prisma.tenant.create({
      data: {
        tenantId: dto.tenantId,
        name: dto.name || dto.tenantId,
      },
    });
    return tenant;
  }

  /**
   * Fonction pour trouver tous les tenants
   */
  async findAll() {
    return this.prisma.tenant.findMany({
      include: {
        _count: {
          select: { applications: true, licenses: true },
        },
      },
    });
  }

  /**
   * Fonction pour trouver un tenant par son tenantId
   * @param tenantId
   */
  async findByTenantId(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { tenantId },
      include: {
        applications: true,
        licenses: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!tenant) throw new NotFoundException(`Tenant ${tenantId} introuvable`);

    return tenant;
  }

  /**
   * Fonction pour trouver un tenant par son Id
   * @param id
   */
  async findById(id: string) {
    return this.prisma.tenant.findUnique({
      where: { id },
    });
  }

}
