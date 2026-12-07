import {
    IsInt,
    IsNotEmpty,
    IsDateString,
    IsString,
    IsBoolean,
    IsNumber,
  } from 'class-validator';
  import { ApiProperty } from '@nestjs/swagger';
  
  export class UploadFileDto {
    @ApiProperty({ example: 'bilan'})
    @IsString()
    @IsNotEmpty()
    type: string;
  
    @ApiProperty({ example: '1' })
    @IsNumber()
    @IsNotEmpty()
    consultation_id: string;
  
    
  }
  