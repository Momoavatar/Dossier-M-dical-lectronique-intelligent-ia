import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class CreateAuthenticationDto {
  @ApiProperty({ example: 'user.user@domain.sn' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'strongpassword123@' })
  @IsNotEmpty()
  password: string;
}
