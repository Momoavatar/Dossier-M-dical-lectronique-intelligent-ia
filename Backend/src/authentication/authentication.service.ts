import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateAuthenticationDto } from './dto/create-authentication.dto';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import { ConfirmLogin } from './dto/confirm-login';
import sendOtpMain from 'src/utils/MailSender';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { ResendOtpBody } from './dto/resend-otp.dto';
import { Logger } from '@nestjs/common';

@Injectable()
export class AuthenticationService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly databaseService: DatabaseService,
    private configService: ConfigService,
  ) {}

  private readonly logger = new Logger(AuthenticationService.name);

  async login(loginBody: CreateAuthenticationDto, browser: string, ip: string) {
    const { email, password } = loginBody;
    const userFound = await this.databaseService.user.findUnique({
      where: { email },
    });

    if (!userFound) {
      console.log('email or password incorrect');
      throw new UnauthorizedException('email or password incorrect');
    }
    const status = userFound.status;

    if (!status) {
      console.log('Your account got disable');
      this.logger.log(
        `Utilisateur ${userFound.userId} attemps to log in on disabled account`,
      );
      throw new ForbiddenException('Your account got disable');
    }

    const loginAttemps = userFound.failedLoginAttemps;
    const userId = userFound.userId;

    if (loginAttemps === 3) {
      await this.databaseService.user.update({
        where: { userId },
        data: {
          status: false,
        },
      });
      this.logger.warn(
        `User ${userFound.userId} failed attemps to log in n disabled account`,
      );
      throw new ForbiddenException('Your account got disable');
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      userFound?.password,
    );
    if (!isPasswordCorrect) {
      this.logger.error(
        `User ${userFound.userId} failed to connect email or password incorrect`,
      );
      const newAttempsCount = loginAttemps + 1;
      await this.databaseService.user.update({
        where: { userId },
        data: {
          failedLoginAttemps: newAttempsCount,
        },
      });
      throw new UnauthorizedException('email or password incorrect');
    }

    const otpRaw = randomInt(1000, 9999).toString();
    const salt = 12;
    const hashedOtp = await bcrypt.hash(otpRaw, salt);

    const loginSessionData = {
      id: crypto.randomUUID(),
      userId: userFound.userId,
      otp: hashedOtp,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000), //  10 minutes from now
      createdAt: new Date(),
      browser: browser,
      ipAddress: ip,
    };

    await this.databaseService.loginSession.create({
      data: loginSessionData,
    });
    this.logger.log(`User ${userId} initiate login from ${ip}`);

     // activate or deactivate the mail sending according to the environment
     if(this.configService.get<string>('NODE_ENV') !== 'development')
      await sendOtpMain("Gestion Dossier medical: code otp", otpRaw, userFound.email, this.configService);
    else
      console.log(otpRaw);


    return {
      message: `check your inbox ${userFound.email} the code expire in 10 minutes`,
      loginSession: loginSessionData?.id,
      statusCode: 200,
    };
  }

  async confirmLogin(confirmLoginBody: ConfirmLogin, response: Response) {
    const { loginSessionId, code } = confirmLoginBody;
    const id = loginSessionId;
    const foundSession = await this.databaseService.loginSession.findFirst({
      where: { id },
    });
    if (foundSession?.verified) {
      throw new UnauthorizedException('this session is not anymore available');
    }
    if (!foundSession) {
      throw new UnauthorizedException('this session do not exist');
    }

    const currentDate = new Date();
    const checkedDate = new Date(foundSession.otpExpiresAt);

    const dateIsExpired = checkedDate <= currentDate;
    if (dateIsExpired) {
      throw new UnauthorizedException('Login session expired');
    }

    const isCodeValid = await bcrypt.compare(code, foundSession.otp);
    if (!isCodeValid) {
      throw new UnauthorizedException('Otp code is invalid');
    }

    const loginSessionUser = await this.databaseService.loginSession.findUnique(
      {
        where: { id },
        include: {
          user: {
            select: {
              email: true,
              role: true,
            },
          },
        },
      },
    );
    const email = loginSessionUser?.user.email;
    const role = loginSessionUser?.user.role;
    const userId = loginSessionUser?.userId;

    // check the active session
    const activeSession = await this.databaseService.loginSession.findMany({
      where: {
        userId: loginSessionUser?.userId,
        isActive: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
    // whenever we found that the user has 2 active sessions running the oldest is disable
    if (activeSession.length >= 2) {
      this.logger.log(`earliest session removed for user ${userId}`);
      await this.databaseService.loginSession.update({
        where: { id: activeSession[0].id },
        data: { isActive: false, refreshToken: null },
      });
    }

    await this.databaseService.loginSession.update({
      where: { id },
      data: { otp: '', verified: true, isActive: true },
    });

    const tokens = await this.getTokens(
      loginSessionId || '',
      loginSessionUser?.userId || '',
      loginSessionUser?.user.email || '',
      loginSessionUser?.user.role?.roleId || 0,
    );
    await this.updateRefreshToken(
      loginSessionUser?.id || '',
      tokens.refreshToken,
    );

    // here we store the token in the cookies
    response.cookie('access_token', tokens.accessToken, {
      httpOnly: true,
      secure: this.configService.get<string>('NODE_ENV') !== 'development',
      sameSite: 'strict',
      expires: new Date(Date.now() + 15 * 60 * 1000), // 15 mn
    });

    response.cookie('refresh_token', tokens.refreshToken, {
      httpOnly: true,
      secure: this.configService.get<string>('NODE_ENV') !== 'development',
      sameSite: 'strict',
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
    });

    await this.databaseService.user.update({
      where: { userId },
      data: {
        failedLoginAttemps: 0,
      },
    });
    this.logger.log(`User ${userId} successfully log in`);

    return {
      message: 'Login successful',
      email: email,
      roleId: role?.roleId,
    };
  }

  async resendOtp(resendOtpBody: ResendOtpBody) {
    try {
      const loginSession = await this.databaseService.loginSession.findUnique({
        where: { id: resendOtpBody.loginSessionId },
        include: {
          user: {
            select: {
              email: true,
            },
          },
        },
      });

      if (!loginSession) {
        throw new NotFoundException('No session found or session expired');
      }

      if (loginSession.isActive) {
        throw new UnauthorizedException('session already confirmed');
      }

      const currentDate = new Date();
      const checkedDate = new Date(loginSession.otpExpiresAt);

      const dateIsExpired = checkedDate <= currentDate;
      if (dateIsExpired) {
        throw new UnauthorizedException('Login session expired');
      }
      const waitTime = 2 * 60 * 1000; // 2 minutes
      if (currentDate.getTime() < loginSession.createdAt.getTime() + waitTime) {
        throw new UnauthorizedException(
          'Please wait 2 minutes before requesting a new code.',
        );
      }

      const otpRaw = randomInt(1000, 9999).toString();
      const salt = 12;
      const hashedOtp = await bcrypt.hash(otpRaw, salt);

      await this.databaseService.loginSession.update({
        where: { id: loginSession.id },
        data: { otp: hashedOtp, createdAt: new Date() },
      });

      // activate or deactivate the mail sending according to the environment
      if(this.configService.get<string>('NODE_ENV') !== 'development')
        await sendOtpMain("Gestion Dossier medical: code otp", otpRaw, loginSession.user.email, this.configService);
      else
        console.log(otpRaw);


      return {
        message: `A new code has been sent to ${loginSession.user.email}. Please check your inbox.`,
        statusCode: 200,
      };
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Internal server error');
    }
  }

  async logout(sessionId: string, response: Response) {
    try {
      if (!sessionId) {
        throw new NotFoundException('This session does not exist');
      }
      const loginSession = await this.databaseService.loginSession.findUnique({
        where: { id: sessionId },
      });

      if (!loginSession) {
        throw new NotFoundException('This session does not exist');
      }

      await this.databaseService.loginSession.update({
        where: { id: sessionId },
        data: {
          refreshToken: null,
          isActive: false,
        },
      });

      response.clearCookie('access_token');
      response.clearCookie('refresh_token');
      return {
        message: 'Successfully logged out',
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Internal server error');
    }
  }

  async refreshTokens(
    sessionId: string,
    refreshToken: string,
    response: Response,
  ) {
    if (!sessionId || !refreshToken) {
      throw new NotFoundException('This session does not exist');
    }
    const loginSession = await this.databaseService.loginSession.findUnique({
      where: { id: sessionId },
    });

    if (!loginSession || !loginSession.isActive || !loginSession.refreshToken) {
      this.logger.warn(
        `User ${loginSession?.userId} access denied while refreshing token`,
      );
      throw new UnauthorizedException('Access Denied');
    }

    this.logger.log(`Session ${sessionId} is refressing ...`);
    const user = await this.databaseService.user.findUnique({
      where: { userId: loginSession?.userId },
      include: { role: true },
    });

    if (!user || !loginSession?.refreshToken) {
      this.logger.warn(
        `User ${loginSession?.userId} access denied while refreshing token`,
      );
      throw new UnauthorizedException('Access Denied');
    }

    const isRefreshTokenValid = await bcrypt.compare(
      refreshToken,
      loginSession.refreshToken,
    );
    if (!isRefreshTokenValid) {
      this.logger.warn(
        `User ${loginSession?.userId} access denied while refreshing token`,
      );
      throw new UnauthorizedException('Access Denied');
    }

    const tokens = await this.getTokens(
      loginSession.id,
      user.userId,
      user.email,
      user.role?.roleId || 0,
    );
    await this.updateRefreshToken(loginSession?.id, tokens.refreshToken);
    this.logger.log(`Session ${sessionId} refreshed successfully`);

    response.cookie('access_token', tokens.accessToken, {
      httpOnly: true,
      secure: this.configService.get<string>('NODE_ENV') !== 'development',
      sameSite: 'strict',
      expires: new Date(Date.now() + 15 * 60 * 1000), // 15 mn
    });

    response.cookie('refresh_token', tokens.refreshToken, {
      httpOnly: true,
      secure: this.configService.get<string>('NODE_ENV') !== 'development',
      sameSite: 'strict',
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
    });

    return {
      message: 'Tokens refreshed successfully',
      email: user.email,
      roleId: user.role?.roleId,
    };
  }

  async updateRefreshToken(sessionId: string, refreshToken: string) {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.databaseService.loginSession.update({
      where: { id: sessionId },
      data: { refreshToken: hashedRefreshToken },
    });
  }

  async getTokens(sessionId, userId, email: string, roleId: number) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: email, userId: userId, sessionId: sessionId, roleId: roleId },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        { sub: email, sessionId: sessionId },
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
          expiresIn: '7d',
        },
      ),
    ]);
    return {
      accessToken,
      refreshToken,
    };
  }
}
