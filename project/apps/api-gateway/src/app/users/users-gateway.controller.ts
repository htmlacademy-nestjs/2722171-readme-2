import type {
  JwtPayload,
  PublicUser,
  UserSubscription,
} from '@project/shared-types';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { DownstreamService } from '../downstream/downstream.service';

@ApiTags('users')
@Controller('users')
export class UsersGatewayController {
  constructor(private readonly downstream: DownstreamService) {}

  @Get('me/subscriptions')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List users followed by the current user' })
  async listSubscriptions(
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<PublicUser[]> {
    const subscriptions = await this.downstream.request<UserSubscription[]>(
      'users',
      'GET',
      `/api/users/${currentUser.sub}/subscriptions`,
    );
    return Promise.all(
      subscriptions.map((subscription) =>
        this.downstream.request<PublicUser>(
          'users',
          'GET',
          `/api/users/${subscription.followedUserId}`,
        ),
      ),
    );
  }

  @Patch('me/password')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change the current user password' })
  changePassword(
    @CurrentUser() currentUser: JwtPayload,
    @Body() body: Record<string, unknown>,
  ): Promise<PublicUser> {
    return this.downstream.request(
      'users',
      'PATCH',
      `/api/users/${currentUser.sub}/password`,
      body,
    );
  }

  @Post(':id/subscribe')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Subscribe to another user' })
  subscribe(
    @Param('id', new ParseUUIDPipe({ version: '4' })) followedUserId: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<UserSubscription> {
    return this.downstream.request(
      'users',
      'POST',
      `/api/users/${currentUser.sub}/subscriptions/${followedUserId}`,
    );
  }

  @Delete(':id/subscribe')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Unsubscribe from another user' })
  @ApiNoContentResponse({ description: 'Subscription removed' })
  unsubscribe(
    @Param('id', new ParseUUIDPipe({ version: '4' })) followedUserId: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<void> {
    return this.downstream.request(
      'users',
      'DELETE',
      `/api/users/${currentUser.sub}/subscriptions/${followedUserId}`,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an aggregated user profile' })
  @ApiOkResponse({ description: 'User data with publication/follower counts' })
  async getById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<PublicUser> {
    const [user, posts] = await Promise.all([
      this.downstream.request<PublicUser>('users', 'GET', `/api/users/${id}`),
      this.downstream.request<{ count: number }>(
        'blog',
        'GET',
        '/api/posts/count',
        undefined,
        { authorId: id },
      ),
    ]);
    return { ...user, postCount: posts.count };
  }
}
