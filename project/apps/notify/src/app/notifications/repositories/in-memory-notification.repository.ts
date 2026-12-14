import type {
  NotificationPublication,
  NotificationSubscriber,
} from '../notification.types';
import { NotificationRepository } from './notification.repository';

export class InMemoryNotificationRepository implements NotificationRepository {
  private readonly subscribers = new Map<string, NotificationSubscriber>();
  private readonly publications = new Map<string, NotificationPublication>();

  async upsertSubscriber(subscriber: NotificationSubscriber): Promise<void> {
    const current = this.subscribers.get(subscriber.userId);
    this.subscribers.set(subscriber.userId, {
      ...subscriber,
      registeredAt: current?.registeredAt ?? subscriber.registeredAt,
      lastNotifiedAt: current?.lastNotifiedAt,
    });
  }

  async savePublication(publication: NotificationPublication): Promise<void> {
    if (!this.publications.has(publication.eventId)) {
      this.publications.set(publication.eventId, { ...publication });
    }
  }

  async findSubscribers(): Promise<NotificationSubscriber[]> {
    return [...this.subscribers.values()].map((item) => ({ ...item }));
  }

  async findPublicationsAfter(
    timestamp: string,
  ): Promise<NotificationPublication[]> {
    return [...this.publications.values()]
      .filter((item) => item.occurredAt > timestamp)
      .sort((left, right) => left.occurredAt.localeCompare(right.occurredAt))
      .map((item) => ({ ...item }));
  }

  async markDelivered(userId: string, timestamp: string): Promise<void> {
    const subscriber = this.subscribers.get(userId);
    if (subscriber) {
      subscriber.lastNotifiedAt = timestamp;
    }
  }
}
