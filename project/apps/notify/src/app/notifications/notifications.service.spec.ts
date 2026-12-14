import type {
  PostPublishedEvent,
  UserRegisteredEvent,
} from '@project/shared-types';
import { DigestMailer } from './mail/digest-mailer';
import type {
  NotificationPublication,
  NotificationSubscriber,
} from './notification.types';
import { NotificationsService } from './notifications.service';
import { InMemoryNotificationRepository } from './repositories/in-memory-notification.repository';

class TestMailer implements DigestMailer {
  readonly deliveries: Array<{
    subscriber: NotificationSubscriber;
    publications: NotificationPublication[];
  }> = [];

  async sendDigest(
    subscriber: NotificationSubscriber,
    publications: NotificationPublication[],
  ): Promise<void> {
    this.deliveries.push({ subscriber, publications });
  }
}

describe('NotificationsService', () => {
  let service: NotificationsService;
  let mailer: TestMailer;

  beforeEach(() => {
    mailer = new TestMailer();
    service = new NotificationsService(
      new InMemoryNotificationRepository(),
      mailer,
    );
  });

  it('sends each subscriber only publications since their last digest', async () => {
    const userEvent: UserRegisteredEvent = {
      eventId: 'user-event',
      occurredAt: '2026-12-08T10:00:00.000Z',
      user: {
        id: 'user-id',
        email: 'student@example.com',
        name: 'Course Student',
      },
    };
    const postEvent: PostPublishedEvent = {
      eventId: 'post-event',
      occurredAt: '2026-12-08T11:00:00.000Z',
      postId: 'post-id',
      authorId: 'author-id',
      title: 'A new Readme publication',
      publishedAt: '2026-12-08T11:00:00.000Z',
    };
    await service.registerSubscriber(userEvent);
    await service.registerPublication(postEvent);

    await expect(service.sendDigest()).resolves.toMatchObject({
      sentCount: 1,
      publicationCount: 1,
    });
    await expect(service.sendDigest()).resolves.toMatchObject({
      sentCount: 0,
      skippedCount: 1,
    });
    expect(mailer.deliveries).toHaveLength(1);
    expect(mailer.deliveries[0].publications[0].postId).toBe('post-id');
  });
});
