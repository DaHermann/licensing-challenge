import { IsString, IsOptional, MinLength } from 'class-validator';

export class CreateTenantDto {
  @IsString()
  @MinLength(1)
  tenantId: string;

  @IsString()
  @IsOptional()
  name?: string;
}
