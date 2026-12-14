import type {
  NotificationPublication,
  NotificationSubscriber,
} from '../notification.types';

export abstract class NotificationRepository {
  abstract upsertSubscriber(subscriber: NotificationSubscriber): Promise<void>;
  abstract savePublication(publication: NotificationPublication): Promise<void>;
  abstract findSubscribers(): Promise<NotificationSubscriber[]>;
  abstract findPublicationsAfter(
    timestamp: string,
  ): Promise<NotificationPublication[]>;
  abstract markDelivered(userId: string, timestamp: string): Promise<void>;
}
