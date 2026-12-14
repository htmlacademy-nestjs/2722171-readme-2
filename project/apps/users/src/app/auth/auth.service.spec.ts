import { JwtTokenType, type PublicUser } from '@project/shared-types';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const user: PublicUser = {
    id: '78859675-0ba1-4d10-9c46-9e0672d7272b',
    email: 'student@example.com',
    name: 'Course Student',
    createdAt: '2026-12-08T00:00:00.000Z',
  };
  const config = {
    JWT_ACCESS_SECRET: 'test-access-secret-with-more-than-32-characters',
    JWT_REFRESH_SECRET: 'test-refresh-secret-with-more-than-32-characters',
    JWT_ACCESS_EXPIRES_IN_SECONDS: 900,
    JWT_REFRESH_EXPIRES_IN_SECONDS: 604800,
  };

  function createService() {
    const usersService = {
      login: jest.fn().mockResolvedValue(user),
      getById: jest.fn().mockResolvedValue(user),
    } as unknown as UsersService;
    const jwtService = new JwtService();
    const service = new AuthService(
      usersService,
      jwtService,
      new ConfigService(config),
    );

    return { service, jwtService };
  }

  it('issues distinct access and refresh tokens with the expected types', async () => {
    const { service, jwtService } = createService();

    const tokens = await service.login({
      email: user.email,
      password: 'secret12',
    });
    const accessPayload = await jwtService.verifyAsync(tokens.accessToken, {
      secret: config.JWT_ACCESS_SECRET,
    });
    const refreshPayload = await jwtService.verifyAsync(tokens.refreshToken, {
      secret: config.JWT_REFRESH_SECRET,
    });

    expect(accessPayload).toMatchObject({
      sub: user.id,
      type: JwtTokenType.Access,
    });
    expect(refreshPayload).toMatchObject({
      sub: user.id,
      type: JwtTokenType.Refresh,
    });
    expect(accessPayload.jti).not.toBe(refreshPayload.jti);
  });

  it('rejects an access token at the refresh endpoint', async () => {
    const { service } = createService();
    const tokens = await service.login({
      email: user.email,
      password: 'secret12',
    });

    await expect(service.refresh(tokens.accessToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
