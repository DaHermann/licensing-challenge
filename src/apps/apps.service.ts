import { Injectable, Inject, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LicenseRequest } from '../auth/jwt.strategy';
import { RegisterAppDto } from './dto/register-app.dto';


/**
 * Service permettant de gerer les applications
 */
@Injectable()
export class AppsService {
  constructor(@Inject(PrismaService) private prisma: PrismaService) {}

  /**
   * Function permettant de creer une licence
   * @param dto
   * @param license
   */
  async register(dto: RegisterAppDto, license: LicenseRequest) {
    const app = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.$queryRawUnsafe<{ id: string }[]>(
        `SELECT id FROM tenants WHERE "tenantId" = $1 FOR UPDATE`,
        license.tenantId
      );

      if (!tenant || tenant.length === 0) {
        throw new ForbiddenException(`Tenant ${license.tenantId} introuvable`);
      }

      const tenantUuid = tenant[0].id;
      const currentApps = await tx.application.count({
        where: { tenantId: tenantUuid },
      });

      console.log(`[maxApps] ${license.tenantId}: ${currentApps}/${license.maxApps}`);

      if (currentApps >= license.maxApps) {
        throw new ForbiddenException(
          `Limite d'applications atteinte (${license.maxApps}). Vous avez déjà ${currentApps} application(s). Passez à un plan supérieur pour en créer davantage.`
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
      message: 'Application enregistrée avec succès',
      application: app,
      currentApps: totalApps,
      maxApps: license.maxApps,
    };
  }

  /**
   * Function renvoyant la licence
   * @param license
   */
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
