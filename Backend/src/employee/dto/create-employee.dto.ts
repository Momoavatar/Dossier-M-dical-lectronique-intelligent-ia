import {
  IsEmail,
  IsEnum,
  IsBoolean,
  IsNotEmpty,
  IsString,
  IsOptional,
} from 'class-validator';
import { Sexe } from 'src/users/sexe.enum';
import { TYPE } from '../entities/type.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty({example: '003'})
  @IsNotEmpty()
  @IsString()
  matricule: string;

  @ApiProperty({ example: 'John' })
  @IsNotEmpty()
  @IsString()
  employeefirstname: string;

  @ApiProperty({ example: 'Doe' })
  @IsNotEmpty()
  @IsString()
  employeename: string;

  @ApiProperty({ example: '1990-01-01' })
  @IsNotEmpty()
  @IsString()
  birthday: string;

  @ApiProperty({ example: 'New York' })
  @IsNotEmpty()
  @IsString()
  birthplace: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123 Main St' })
  @IsString()
  home: string;

  @ApiProperty({ example: '1234567890' })
  @IsNotEmpty()
  @IsString()
  telNumber: string;

  @ApiProperty({ enum: Sexe, example: Sexe.Homme })
  @IsEnum(Sexe)
  sexe: Sexe;

  @ApiProperty({ example: 'O+' })
  @IsOptional()
  @IsString()
  bloodtype: string;

  @ApiProperty({ example: 'Developer' })
  @IsNotEmpty()
  @IsString()
  poste: string;

  @ApiProperty({ example: 'IT' })
  @IsNotEmpty()
  @IsString()
  department: string;

  @ApiProperty({ example: false, default: false })
  @IsBoolean()
  @IsOptional()
  pregnancyStatus?: boolean = false;

  @ApiProperty({example: "SHAM-1098"})
  @IsString()
  @IsOptional()
  insuranceNumber: string;

  @ApiProperty({ enum: TYPE, example: TYPE.TITULAIRE })
  @IsEnum(TYPE)
  @IsNotEmpty()
  type: TYPE;
}
