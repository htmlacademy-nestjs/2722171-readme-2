import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InMemoryUserRepository } from './repositories/user.repository';
import { InMemorySubscriptionRepository } from './repositories/subscription.repository';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    service = new UsersService(new InMemoryUserRepository());
  });

  it('registers a user and returns only public fields', async () => {
    const user = await service.register({
      email: 'Student@Example.com',
      name: ' Course Student ',
      password: 'secret12',
    });

    expect(user.email).toBe('student@example.com');
    expect(user.name).toBe('Course Student');
    expect(user).not.toHaveProperty('passwordHash');
    await expect(service.getById(user.id)).resolves.toEqual(user);
  });

  it('rejects duplicate email addresses case-insensitively', async () => {
    await service.register({
      email: 'student@example.com',
      name: 'Course Student',
      password: 'secret12',
    });

    await expect(
      service.register({
        email: 'STUDENT@example.com',
        name: 'Another Student',
        password: 'secret34',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('authenticates valid credentials and rejects invalid ones', async () => {
    await service.register({
      email: 'student@example.com',
      name: 'Course Student',
      password: 'secret12',
    });

    await expect(
      service.login({
        email: 'student@example.com',
        password: 'secret12',
      }),
    ).resolves.not.toHaveProperty('passwordHash');
    await expect(
      service.login({
        email: 'student@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('throws when the requested user does not exist', async () => {
    await expect(service.getById('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('changes a password only after checking the current password', async () => {
    const user = await service.register({
      email: 'password@example.com',
      name: 'Password Student',
      password: 'secret12',
    });

    await expect(
      service.changePassword(user.id, {
        currentPassword: 'wrong12',
        newPassword: 'newpass12',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await service.changePassword(user.id, {
      currentPassword: 'secret12',
      newPassword: 'newpass12',
    });
    await expect(
      service.login({ email: user.email, password: 'newpass12' }),
    ).resolves.toMatchObject({ id: user.id });
  });

  it('creates, lists and removes subscriptions and updates follower counts', async () => {
    const subscriptions = new InMemorySubscriptionRepository();
    service = new UsersService(new InMemoryUserRepository(), subscriptions);
    const subscriber = await service.register({
      email: 'subscriber@example.com',
      name: 'First Student',
      password: 'secret12',
    });
    const author = await service.register({
      email: 'author@example.com',
      name: 'Second Student',
      password: 'secret12',
    });

    await service.subscribe(subscriber.id, author.id);
    await expect(
      service.listSubscriptions(subscriber.id),
    ).resolves.toHaveLength(1);
    await expect(service.getById(author.id)).resolves.toMatchObject({
      subscriberCount: 1,
    });
    await service.unsubscribe(subscriber.id, author.id);
    await expect(service.listSubscriptions(subscriber.id)).resolves.toEqual([]);
  });
});
