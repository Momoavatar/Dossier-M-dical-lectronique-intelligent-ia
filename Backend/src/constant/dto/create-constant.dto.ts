import { IsInt, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConstantDto {
  @ApiProperty({ example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
  @IsUUID()
  @IsNotEmpty()
  constantTypeId: string;

  @ApiProperty({ example: '180' })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  consultationId;
}
