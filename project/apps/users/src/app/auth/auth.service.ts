import {
  JwtPayload,
  JwtTokenType,
  type AuthTokens,
  type PublicUser,
} from '@project/shared-types';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import type { LoginUserDto } from '../users/dto/login-user.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: LoginUserDto): Promise<AuthTokens> {
    const user = await this.usersService.login(dto);
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    if (payload.type !== JwtTokenType.Refresh) {
      throw new UnauthorizedException('A refresh token is required');
    }

    const user = await this.usersService.getById(payload.sub);
    return this.issueTokens(user);
  }

  private async issueTokens(user: PublicUser): Promise<AuthTokens> {
    const commonPayload = { sub: user.id, email: user.email };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        {
          ...commonPayload,
          type: JwtTokenType.Access,
          jti: randomUUID(),
        } satisfies JwtPayload,
        {
          secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
          expiresIn: this.configService.getOrThrow<number>(
            'JWT_ACCESS_EXPIRES_IN_SECONDS',
          ),
        },
      ),
      this.jwtService.signAsync(
        {
          ...commonPayload,
          type: JwtTokenType.Refresh,
          jti: randomUUID(),
        } satisfies JwtPayload,
        {
          secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
          expiresIn: this.configService.getOrThrow<number>(
            'JWT_REFRESH_EXPIRES_IN_SECONDS',
          ),
        },
      ),
    ]);

    return { accessToken, refreshToken, user };
  }
}
