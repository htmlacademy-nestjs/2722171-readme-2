import type { PublicUser, UserSubscription } from '@project/shared-types';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { UserEventsPublisher } from '../messaging/user-events.publisher';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UserEntity } from './domain/user.entity';
import { LoginUserDto } from './dto/login-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UserRepository } from './repositories/user.repository';
import { SubscriptionRepository } from './repositories/subscription.repository';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly subscriptionRepository?: SubscriptionRepository,
    private readonly userEventsPublisher?: UserEventsPublisher,
  ) {}

  async register(dto: RegisterUserDto): Promise<PublicUser> {
    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    const user = await UserEntity.create({
      id: randomUUID(),
      email,
      name: dto.name.trim(),
      password: dto.password,
      avatarUrl: dto.avatarUrl,
    });

    await this.userRepository.save(user);
    this.userEventsPublisher?.registered(user.toPublicUser());

    return user.toPublicUser();
  }

  async login(dto: LoginUserDto): Promise<PublicUser> {
    const user = await this.userRepository.findByEmail(
      dto.email.trim().toLowerCase(),
    );

    if (!user || !(await user.comparePassword(dto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return user.toPublicUser();
  }

  async getById(id: string): Promise<PublicUser> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException(`User ${id} was not found`);
    }

    const publicUser = user.toPublicUser();
    publicUser.subscriberCount = this.subscriptionRepository
      ? await this.subscriptionRepository.countByFollowedUserId(id)
      : 0;
    return publicUser;
  }

  async changePassword(
    id: string,
    dto: ChangePasswordDto,
  ): Promise<PublicUser> {
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('The new password must be different');
    }
    const user = await this.getEntityById(id);
    const changed = await user.changePassword(
      dto.currentPassword,
      dto.newPassword,
    );
    if (!changed) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    await this.userRepository.save(user);
    return user.toPublicUser();
  }

  async subscribe(
    subscriberId: string,
    followedUserId: string,
  ): Promise<UserSubscription> {
    if (!this.subscriptionRepository) {
      throw new BadRequestException('Subscriptions are unavailable');
    }
    if (subscriberId === followedUserId) {
      throw new BadRequestException('A user cannot subscribe to themselves');
    }
    await Promise.all([
      this.getEntityById(subscriberId),
      this.getEntityById(followedUserId),
    ]);
    const subscription: UserSubscription = {
      subscriberId,
      followedUserId,
      createdAt: new Date().toISOString(),
    };
    if (!(await this.subscriptionRepository.create(subscription))) {
      throw new ConflictException('Subscription already exists');
    }
    return subscription;
  }

  async unsubscribe(
    subscriberId: string,
    followedUserId: string,
  ): Promise<void> {
    if (
      !this.subscriptionRepository ||
      !(await this.subscriptionRepository.delete(subscriberId, followedUserId))
    ) {
      throw new NotFoundException('Subscription was not found');
    }
  }

  async listSubscriptions(subscriberId: string): Promise<UserSubscription[]> {
    await this.getEntityById(subscriberId);
    return this.subscriptionRepository?.findBySubscriberId(subscriberId) ?? [];
  }

  private async getEntityById(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User ${id} was not found`);
    }
    return user;
  }
}
