import type { AuthTokens, JwtPayload, PublicUser } from '@project/shared-types';
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { DownstreamService } from '../downstream/downstream.service';
import { AccessTokenGuard } from './access-token.guard';
import { AnonymousOnlyGuard } from './anonymous-only.guard';
import { CurrentUser } from './current-user.decorator';

@ApiTags('authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly downstream: DownstreamService) {}

  @Post('register')
  @UseGuards(AnonymousOnlyGuard)
  @ApiOperation({ summary: 'Register a user' })
  register(@Body() body: Record<string, unknown>): Promise<PublicUser> {
    return this.downstream.request(
      'users',
      'POST',
      '/api/users/register',
      body,
    );
  }

  @Post('login')
  @ApiOperation({ summary: 'Issue access and refresh tokens' })
  login(@Body() body: Record<string, unknown>): Promise<AuthTokens> {
    return this.downstream.request('users', 'POST', '/api/auth/login', body);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh an access token' })
  refresh(@Body() body: Record<string, unknown>): Promise<AuthTokens> {
    return this.downstream.request('users', 'POST', '/api/auth/refresh', body);
  }

  @Get('check')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Validate access token and return the user' })
  @ApiOkResponse({ description: 'Current user' })
  check(@CurrentUser() user: JwtPayload): Promise<PublicUser> {
    return this.downstream.request('users', 'GET', `/api/users/${user.sub}`);
  }
}
