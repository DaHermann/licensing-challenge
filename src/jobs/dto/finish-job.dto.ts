import { IsString, IsEnum } from 'class-validator';

export enum JobCompletionStatus {
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export class FinishJobDto {
  @IsString()
  jobId: string;

  @IsEnum(JobCompletionStatus)
  status: JobCompletionStatus;
}
