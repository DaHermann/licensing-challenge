import { Inject, Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { LicenseRequest } from '../auth/jwt.strategy';
import { JobStatus } from '@prisma/client';
import { CreateJobDto } from './dto/create-job.dto';
import { StartJobDto } from './dto/start-job.dto';
import { FinishJobDto } from './dto/finish-job.dto';

/**
 * Service des Jobs
 */
@Injectable()
export class JobsService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(RedisService) private redis: RedisService,
  ) {}

  /**
   * Funtion pour la creation d'un job
   * @param dto
   * @param license
   */
  async create(dto: CreateJobDto, license: LicenseRequest) {
    const app = await this.prisma.application.findFirst({
      where: {
        id: dto.applicationId,
        tenant: { tenantId: license.tenantId },
      },
    });

    if (!app) {
      throw new NotFoundException(`Application ${dto.applicationId} introuvable ou non autorisée`);
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { tenantId: license.tenantId },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant ${license.tenantId} introuvable`);
    }

    const job = await this.prisma.job.create({
      data: {
        name: dto.name,
        applicationId: dto.applicationId,
        tenantId: tenant.id,
        status: JobStatus.PENDING,
      },
    });

    return { message: 'Job créé (en attente)', job };
  }

  /**
   * Function pour demarrer un Job
   * @param dto
   * @param license
   */
  async start(dto: StartJobDto, license: LicenseRequest) {
    const canExecute = await this.redis.canExecute(
      license.tenantId,
      license.maxExecutionsPer24h,
    );

    if (!canExecute) {
      throw new ForbiddenException(
        `Quota d'exécutions atteint (${license.maxExecutionsPer24h} jobs / 24h). ` +
        `Attendez que des exécutions sortent de la fenêtre glissante, ou passez à un plan supérieur.`
      );
    }

    const job = await this.prisma.job.update({
      where: { id: dto.jobId },
      data: {
        status: JobStatus.RUNNING,
        startedAt: new Date(),
      },
    });

    await this.prisma.executionLog.create({
      data: {
        tenantId: license.tenantId,
        jobId: job.id,
      },
    });

    const currentExecutions = await this.redis.getExecutionCount(license.tenantId);

    return {
      message: 'Job démarré avec succès',
      job,
      executionsToday: currentExecutions,
      maxExecutions: license.maxExecutionsPer24h,
      remaining: license.maxExecutionsPer24h - currentExecutions,
    };
  }

  /**
   * Function pour terminer un job
   * @param dto
   * @param license
   */
  async finish(dto: FinishJobDto, license: LicenseRequest) {
    const existing = await this.prisma.job.findFirst({
      where: {
        id: dto.jobId,
        tenant: { tenantId: license.tenantId },
      },
    });

    if (!existing) {
      throw new NotFoundException(`Job ${dto.jobId} introuvable ou non autorisé`);
    }

    const job = await this.prisma.job.update({
      where: { id: dto.jobId },
      data: {
        status: dto.status === 'COMPLETED' ? JobStatus.COMPLETED : JobStatus.FAILED,
        finishedAt: new Date(),
      },
    });

    return {
      message: `Job terminé avec le statut ${dto.status}`,
      job,
    };
  }

  /**
   * Function pour Lister les Job par licence
   * @param license
   */
  async listByTenant(license: LicenseRequest) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { tenantId: license.tenantId },
      include: {
        jobs: {
          orderBy: { createdAt: 'desc' },
          include: { application: true },
        },
      },
    });

    const currentExecutions = await this.redis.getExecutionCount(license.tenantId);

    return {
      tenantId: license.tenantId,
      maxExecutions: license.maxExecutionsPer24h,
      currentExecutions,
      remaining: license.maxExecutionsPer24h - currentExecutions,
      jobs: tenant?.jobs || [],
    };
  }
}
