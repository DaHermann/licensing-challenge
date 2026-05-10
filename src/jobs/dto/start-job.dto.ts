import { IsString } from 'class-validator';

export class StartJobDto {
  @IsString()
  jobId: string;
}
