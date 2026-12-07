import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { DatabaseService } from 'src/database/database.service';

/**
 * This function help us extract the token from the cookie
 */

const cookieExtractor = (req: Request): string | null => {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies['access_token'];
  }
  return token;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly databaseService: DatabaseService,
  ) {
    /**
     * Configure passport-jwt:
     * - jwtFromRequest: read token from `access_token` cookie
     * - ignoreExpiration: reject expired tokens (set to false)
     * - secretOrKey: verify signature using JWT_SECRET from configuration
     */
    super({
      jwtFromRequest: cookieExtractor,
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') as string,
    });
  }
  /**
   * Runs after the token has been decoded and verified.
   * Ensures the referenced login session and user are still valid.
   * Returns an augmented payload that will become `req.user`.
   */
  async validate(payload: any) {
    const { sessionId, sub } = payload;
    const session = await this.databaseService.loginSession.findUnique({
      where: { id: sessionId },
    });

    if (!session || !session.isActive || !session.refreshToken) {
      throw new UnauthorizedException('Session invalide ou expirée.');
    }

    const user = await this.databaseService.user.findUnique({
      where: { email: sub },
    });

    if (!user || !user.status) {
      throw new UnauthorizedException('Utilisateur désactivé.');
    }
    // Attach sessionId to the request user payload for downstream guards/controllers
    return { ...payload, sessionId };
  }
}
