import type {
  NotificationPublication,
  NotificationSubscriber,
} from '../notification.types';

export abstract class DigestMailer {
  abstract sendDigest(
    subscriber: NotificationSubscriber,
    publications: NotificationPublication[],
  ): Promise<void>;
}
