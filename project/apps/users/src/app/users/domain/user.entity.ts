import type { PublicUser, User } from '@project/shared-types';
import { compare, hash } from 'bcrypt';

const DEFAULT_HASH_ROUNDS = 10;

export interface CreateUserEntityData {
  id: string;
  email: string;
  name: string;
  password: string;
  avatarUrl?: string;
  createdAt?: string;
}

export class UserEntity {
  private constructor(private readonly user: User) {}

  static restore(user: User): UserEntity {
    return new UserEntity({ ...user });
  }

  static async create(
    data: CreateUserEntityData,
    hashRounds = DEFAULT_HASH_ROUNDS,
  ): Promise<UserEntity> {
    const passwordHash = await hash(data.password, hashRounds);

    return new UserEntity({
      id: data.id,
      email: data.email,
      name: data.name,
      passwordHash,
      avatarUrl: data.avatarUrl,
      createdAt: data.createdAt ?? new Date().toISOString(),
    });
  }

  get id(): string {
    return this.user.id;
  }

  get email(): string {
    return this.user.email;
  }

  async comparePassword(password: string): Promise<boolean> {
    return compare(password, this.user.passwordHash);
  }

  async changePassword(
    currentPassword: string,
    newPassword: string,
    hashRounds = DEFAULT_HASH_ROUNDS,
  ): Promise<boolean> {
    if (!(await this.comparePassword(currentPassword))) {
      return false;
    }

    this.user.passwordHash = await hash(newPassword, hashRounds);
    return true;
  }

  toPersistence(): User {
    return { ...this.user };
  }

  toPublicUser(): PublicUser {
    return {
      id: this.user.id,
      email: this.user.email,
      name: this.user.name,
      avatarUrl: this.user.avatarUrl,
      createdAt: this.user.createdAt,
      postCount: 0,
      subscriberCount: 0,
    };
  }
}
