import type { PublicUser } from './user.interface';

export enum JwtTokenType {
  Access = 'access',
  Refresh = 'refresh',
}

export interface JwtPayload {
  sub: string;
  email: string;
  type: JwtTokenType;
  jti: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: PublicUser;
}
