import { Injectable } from '@nestjs/common';
import { UserEntity } from '../domain/user.entity';

export abstract class UserRepository {
  abstract findByEmail(email: string): Promise<UserEntity | null>;
  abstract findById(id: string): Promise<UserEntity | null>;
  abstract save(user: UserEntity): Promise<void>;
}

@Injectable()
export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, UserEntity>();

  async findByEmail(email: string): Promise<UserEntity | null> {
    return (
      [...this.users.values()].find((user) => user.email === email) ?? null
    );
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.users.get(id) ?? null;
  }

  async save(user: UserEntity): Promise<void> {
    this.users.set(user.id, user);
  }
}
