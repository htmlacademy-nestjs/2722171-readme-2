import type {
  PostPublishedEvent,
  UserRegisteredEvent,
} from '@project/shared-types';
import { Injectable, Logger } from '@nestjs/common';
import { DigestMailer } from './mail/digest-mailer';
import type { DigestResult } from './notification.types';
import { NotificationRepository } from './repositories/notification.repository';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly repository: NotificationRepository,
    private readonly mailer: DigestMailer,
  ) {}

  async registerSubscriber(event: UserRegisteredEvent): Promise<void> {
    await this.repository.upsertSubscriber({
      userId: event.user.id,
      email: event.user.email,
      name: event.user.name,
      registeredAt: event.occurredAt,
    });
  }

  async registerPublication(event: PostPublishedEvent): Promise<void> {
    await this.repository.savePublication({ ...event });
  }

  async sendDigest(): Promise<DigestResult> {
    const subscribers = await this.repository.findSubscribers();
    const deliveries = await Promise.all(
      subscribers.map(async (subscriber) => {
        const after = subscriber.lastNotifiedAt ?? subscriber.registeredAt;
        const publications = await this.repository.findPublicationsAfter(after);
        if (publications.length === 0) {
          return { status: 'skipped' as const, publications: [] };
        }

        try {
          await this.mailer.sendDigest(subscriber, publications);
          const deliveredAt = publications.at(-1)?.occurredAt ?? after;
          await this.repository.markDelivered(subscriber.userId, deliveredAt);
          return { status: 'sent' as const, publications };
        } catch (error) {
          this.logger.error(
            `Failed to send digest to subscriber ${subscriber.userId}`,
            error,
          );
          return { status: 'failed' as const, publications: [] };
        }
      }),
    );

    const publicationIds = new Set(
      deliveries.flatMap(({ publications }) =>
        publications.map(({ postId }) => postId),
      ),
    );

    return {
      subscriberCount: subscribers.length,
      sentCount: deliveries.filter(({ status }) => status === 'sent').length,
      skippedCount: deliveries.filter(({ status }) => status === 'skipped')
        .length,
      failedCount: deliveries.filter(({ status }) => status === 'failed')
        .length,
      publicationCount: publicationIds.size,
    };
  }
}
