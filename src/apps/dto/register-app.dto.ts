import { IsString, MinLength } from 'class-validator';

// DTO d'enregistrement de App
export class RegisterAppDto {
  @IsString()
  @MinLength(1)
  name: string;
}
