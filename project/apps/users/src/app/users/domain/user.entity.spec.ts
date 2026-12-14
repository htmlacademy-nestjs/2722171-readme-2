import { UserEntity } from './user.entity';

describe('UserEntity', () => {
  it('hashes a password and compares it without exposing the plain value', async () => {
    const entity = await UserEntity.create(
      {
        id: 'user-id',
        email: 'student@example.com',
        name: 'Course Student',
        password: 'secret12',
      },
      4,
    );

    expect(entity.toPersistence().passwordHash).not.toBe('secret12');
    await expect(entity.comparePassword('secret12')).resolves.toBe(true);
    await expect(entity.comparePassword('wrong-password')).resolves.toBe(false);
    expect(entity.toPublicUser()).not.toHaveProperty('passwordHash');
    expect(entity.toPublicUser()).toMatchObject({
      postCount: 0,
      subscriberCount: 0,
    });
  });

  it('restores a persisted user without hashing the password again', async () => {
    const persisted = {
      id: 'persisted-user',
      email: 'saved@example.com',
      name: 'Saved User',
      passwordHash:
        '$2b$04$FQZ5mu67Z2C6ZtFqXaxJJem3KvqcYhdRAA5fNQHo3lYlz6P8DzaQG',
      createdAt: '2026-12-08T00:00:00.000Z',
    };

    const entity = UserEntity.restore(persisted);

    expect(entity.toPersistence()).toEqual(persisted);
  });

  it('changes the password only when the current password matches', async () => {
    const entity = await UserEntity.create(
      {
        id: 'user-id',
        email: 'student@example.com',
        name: 'Course Student',
        password: 'secret12',
      },
      4,
    );

    await expect(entity.changePassword('wrong', 'newpass12', 4)).resolves.toBe(
      false,
    );
    await expect(
      entity.changePassword('secret12', 'newpass12', 4),
    ).resolves.toBe(true);
    await expect(entity.comparePassword('secret12')).resolves.toBe(false);
    await expect(entity.comparePassword('newpass12')).resolves.toBe(true);
  });
});
