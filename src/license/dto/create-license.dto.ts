import { IsString, IsNumber, IsOptional, IsEnum, IsISO8601 } from 'class-validator';
import { LicenseStatus } from '@prisma/client';

export class CreateLicenseDto {
  @IsString()
  tenantId: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsNumber()
  maxApps: number;

  @IsNumber()
  maxExecutionsPer24h: number;

  @IsISO8601()
  validFrom: string;

  @IsISO8601()
  validTo: string;

  @IsEnum(LicenseStatus)
  @IsOptional()
  status?: LicenseStatus;
}
