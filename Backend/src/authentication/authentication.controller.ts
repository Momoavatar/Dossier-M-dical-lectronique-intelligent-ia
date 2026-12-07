import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Ip,
  ValidationPipe,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { CreateAuthenticationDto } from './dto/create-authentication.dto';
import { ConfirmLogin } from './dto/confirm-login';
import { RefreshTokenGuard } from './guards/refresh.guard';
import { Request, Response } from 'express';
import { JwtGuard } from './guards/jwt.guard';
import { ResendOtpBody } from './dto/resend-otp.dto';
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler';
@Controller('auth')
@UseGuards(ThrottlerGuard)
@SkipThrottle()
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationService) {}

  @SkipThrottle({default: false})
  @Post('login')
  async login(
    @Body(ValidationPipe) createAuthenticationDto: CreateAuthenticationDto,
    @Req() req: Request,
    @Ip() ip,
  ) {
    const userAgent = req.headers['user-agent'];
    const browser = String(userAgent);
    return await this.authenticationService.login(
      createAuthenticationDto,
      browser,
      ip,
    );
  }

  @SkipThrottle({default: false})
  @Post('confirm')
  async confirm(
    @Body(ValidationPipe) confirmLoginDto: ConfirmLogin,
    @Res({ passthrough: true }) response: Response,
  ) {
    return await this.authenticationService.confirmLogin(
      confirmLoginDto,
      response,
    );
  }

  @SkipThrottle({default: false})
  @Post('resend-otp')
  async resendOtp(@Body(ValidationPipe) resendOtpBody: ResendOtpBody) {
    return await this.authenticationService.resendOtp(resendOtpBody);
  }

  @UseGuards(JwtGuard)
  @Post('logout')
  logout(
    @Req() req: Request & { user: any },
    @Res({ passthrough: true }) response: Response,
  ) {
    const sessionId = req.user['sessionId'];
    return this.authenticationService.logout(sessionId, response);
  }

  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  refreshTokens(
    @Req() req: Request & { user: any },
    @Res({ passthrough: true }) response: Response,
  ) {
    const sessionId = req.user['sessionId'];
    const refreshToken = req.user['refreshToken'];
    return this.authenticationService.refreshTokens(
      sessionId,
      refreshToken,
      response,
    );
  }
}
