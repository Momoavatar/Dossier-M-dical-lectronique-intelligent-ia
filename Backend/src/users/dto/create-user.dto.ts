import { IsEmail, IsEnum, IsNotEmpty, IsString, IsInt } from 'class-validator';
import { Sexe } from '../sexe.enum';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  numeroTel: string;

  @IsEnum(Sexe)
  sexe: Sexe;

  @IsInt({ message: 'roleId must be an integer referencing Role table' })
  roleId: number;
}
