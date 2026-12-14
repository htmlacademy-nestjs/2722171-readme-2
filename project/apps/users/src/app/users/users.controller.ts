import type { PublicUser, UserSubscription } from '@project/shared-types';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ChangePasswordDto } from './dto/change-password.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiConflictResponse({ description: 'Email is already registered' })
  register(@Body() dto: RegisterUserDto): Promise<PublicUser> {
    return this.usersService.register(dto);
  }

  @Patch(':id/password')
  @ApiOperation({
    summary: 'Change a user password after checking the current one',
  })
  @ApiOkResponse({ type: UserResponseDto })
  changePassword(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: ChangePasswordDto,
  ): Promise<PublicUser> {
    return this.usersService.changePassword(id, dto);
  }

  @Post(':subscriberId/subscriptions/:followedUserId')
  @ApiOperation({ summary: 'Subscribe to another user' })
  @ApiCreatedResponse({ description: 'Subscription created' })
  @ApiConflictResponse({ description: 'Subscription already exists' })
  subscribe(
    @Param('subscriberId', new ParseUUIDPipe({ version: '4' }))
    subscriberId: string,
    @Param('followedUserId', new ParseUUIDPipe({ version: '4' }))
    followedUserId: string,
  ): Promise<UserSubscription> {
    return this.usersService.subscribe(subscriberId, followedUserId);
  }

  @Delete(':subscriberId/subscriptions/:followedUserId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Unsubscribe from another user' })
  @ApiNoContentResponse({ description: 'Subscription deleted' })
  unsubscribe(
    @Param('subscriberId', new ParseUUIDPipe({ version: '4' }))
    subscriberId: string,
    @Param('followedUserId', new ParseUUIDPipe({ version: '4' }))
    followedUserId: string,
  ): Promise<void> {
    return this.usersService.unsubscribe(subscriberId, followedUserId);
  }

  @Get(':subscriberId/subscriptions')
  @ApiOperation({ summary: 'List subscriptions for a user' })
  @ApiOkResponse({ description: 'User subscription records' })
  listSubscriptions(
    @Param('subscriberId', new ParseUUIDPipe({ version: '4' }))
    subscriberId: string,
  ): Promise<UserSubscription[]> {
    return this.usersService.listSubscriptions(subscriberId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get public user details by identifier' })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: 'User was not found' })
  getById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<PublicUser> {
    return this.usersService.getById(id);
  }
}
