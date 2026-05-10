import { Injectable, Inject, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LicenseRequest } from '../auth/jwt.strategy';
import { RegisterAppDto } from './dto/register-app.dto';


/**
 * Service des App
 */
@Injectable()
export class AppsService {
  constructor(@Inject(PrismaService) private prisma: PrismaService) {}

  async register(dto: RegisterAppDto, license: LicenseRequest) {
    const app = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.$queryRawUnsafe<{ id: string }[]>(
        `SELECT id FROM tenants WHERE "tenantId" = $1 FOR UPDATE`,
        license.tenantId
      );

      if (!tenant || tenant.length === 0) {
        throw new ForbiddenException(`Tenant ${license.tenantId} not found`);
      }

      const tenantUuid = tenant[0].id;
      const currentApps = await tx.application.count({
        where: { tenantId: tenantUuid },
      });

      console.log(`[maxApps] ${license.tenantId}: ${currentApps}/${license.maxApps}`);

      if (currentApps >= license.maxApps) {
        throw new ForbiddenException(
          `App limit reached (${license.maxApps}). You already have ${currentApps} app(s). Upgrade your plan to create more.`
        );
      }

      return tx.application.create({
        data: {
          name: dto.name,
          tenantId: tenantUuid,
        },
      });
    }, {
      isolationLevel: 'Serializable',
      maxWait: 5000,
      timeout: 10000,
    });

    const totalApps = await this.prisma.application.count({
      where: { tenant: { tenantId: license.tenantId } },
    });

    return {
      message: 'Application registered successfully',
      application: app,
      currentApps: totalApps,
      maxApps: license.maxApps,
    };
  }

  async listByTenant(license: LicenseRequest) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { tenantId: license.tenantId },
      include: { applications: true },
    });

    return {
      tenantId: license.tenantId,
      maxApps: license.maxApps,
      currentApps: tenant?.applications.length || 0,
      applications: tenant?.applications || [],
    };
  }
}
