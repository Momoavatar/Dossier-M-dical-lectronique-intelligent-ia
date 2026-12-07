import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResendOtpBody {
  @ApiProperty({ example: 'aedWd123...' })
  @IsString()
  @IsNotEmpty()
  loginSessionId: string;
}
