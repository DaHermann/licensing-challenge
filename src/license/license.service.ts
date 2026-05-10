import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LicenseStatus } from '@prisma/client';
import { CreateLicenseDto } from './dto/create-license.dto';



@Injectable()
export class LicenseService {

  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(JwtService) private jwt: JwtService,
  ) {}

  async create(dto: CreateLicenseDto){
    const tenant = await this.prisma.tenant.upsert({
      where: { tenantId: dto.tenantId },
      update: {},
      create: {
        tenantId: dto.tenantId,
        name: dto.name || dto.tenantId,
      },
    });

    const license = await this.prisma.license.create({
      data: {
        tenantId: tenant.id,
        maxApps: dto.maxApps,
        maxExecutionsPer24h: dto.maxExecutionsPer24h,
        validFrom: new Date(dto.validFrom),
        validTo: new Date(dto.validTo),
        status: dto.status || LicenseStatus.ACTIVE,
      },
    });

    const token = this.jwt.sign({
      sub: tenant.id,
      tenantId: tenant.tenantId,
      maxApps: license.maxApps,
      maxExecutionsPer24h: license.maxExecutionsPer24h,
      validFrom: license.validFrom.toISOString(),
      validTo: license.validTo.toISOString(),
      status: license.status,
    });

    return {
      id: license.id,
      tenantId: tenant.tenantId,
      maxApps: license.maxApps,
      maxExecutionsPer24h: license.maxExecutionsPer24h,
      validFrom: license.validFrom,
      validTo: license.validTo,
      status: license.status,
      token,
      createdAt: license.createdAt,
    };
  }

  async findById(id: string) {
    const license = await this.prisma.license.findUnique({
      where: { id },
      include: { tenant: true },
    });
    if (!license) throw new NotFoundException(`License ${id} not found`);
    return license;
  }

  async findByTenant(tenantId: string) {
    return this.prisma.license.findMany({
      where: { tenant: { tenantId } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async revoke(id: string) {
    return this.prisma.license.update({
      where: { id },
      data: { status: LicenseStatus.REVOKED },
    });
  }

  async suspend(id: string) {
    return this.prisma.license.update({
      where: { id },
      data: { status: LicenseStatus.SUSPENDED },
    });
  }
}
