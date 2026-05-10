import { Controller, Post, Get, Body, Req, UseGuards, Inject } from '@nestjs/common';
import { Request } from 'express';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { StartJobDto } from './dto/start-job.dto';
import { FinishJobDto } from './dto/finish-job.dto';
import { LicenseGuard } from '../auth/license.guard';
import { LicenseRequest } from '../auth/jwt.strategy';

/**
 * Controler de requet Job
 */
@Controller('jobs')
export class JobsController {

  constructor(@Inject(JobsService) private jobsService: JobsService) {}

  /**
   * Route pour la ceation d'un job
   * @param dto
   * @param req
   */
  @UseGuards(LicenseGuard)
  @Post()
  async create(
    @Body() dto: CreateJobDto,
    @Req() req: Request & { license: LicenseRequest },
  ) {
    return this.jobsService.create(dto, req.license);
  }

  /**
   * Route pour demarrer un job
   * @param dto
   * @param req
   */
  @UseGuards(LicenseGuard)
  @Post('start')
  async start(
    @Body() dto: StartJobDto,
    @Req() req: Request & { license: LicenseRequest },
  ) {
    return this.jobsService.start(dto, req.license);
  }

  /**
   * Route pour finir un Job
   * @param dto
   * @param req
   */
  @UseGuards(LicenseGuard)
  @Post('finish')
  async finish(
    @Body() dto: FinishJobDto,
    @Req() req: Request & { license: LicenseRequest },
  ) {
    return this.jobsService.finish(dto, req.license);
  }

  /**
   * Route pour lister les jobs par un licence
   * @param req
   */
  @UseGuards(LicenseGuard)
  @Get()
  async list(@Req() req: Request & { license: LicenseRequest }) {
    return this.jobsService.listByTenant(req.license);
  }
}
