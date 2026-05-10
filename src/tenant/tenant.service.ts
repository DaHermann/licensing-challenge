import { Injectable, NotFoundException, Inject  } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Injectable()
export class TenantService {
  constructor(@Inject(PrismaService) private prisma: PrismaService){}

  async create(dto: CreateTenantDto) {
    const tenant = await this.prisma.tenant.create({
      data: {
        tenantId: dto.tenantId,
        name: dto.name || dto.tenantId,
      },
    });
    return tenant;
  }

  async findAll() {
    return this.prisma.tenant.findMany({
      include: {
        _count: {
          select: { applications: true, licenses: true },
        },
      },
    });
  }

  async findByTenantId(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { tenantId },
      include: {
        applications: true,
        licenses: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!tenant) throw new NotFoundException(`Tenant ${tenantId} not found`);

    return tenant;
  }

  async findById(id: string) {
    return this.prisma.tenant.findUnique({
      where: { id },
    });
  }

}
