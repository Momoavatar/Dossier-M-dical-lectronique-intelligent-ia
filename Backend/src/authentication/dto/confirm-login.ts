import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class ConfirmLogin {
  @ApiProperty({ example: 'aedWd123...' })
  @IsNotEmpty()
  loginSessionId: string;

  @ApiProperty({ example: '1234' })
  @IsNotEmpty()
  code: string;
}
