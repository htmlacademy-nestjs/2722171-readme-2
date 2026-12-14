export interface NotificationSubscriber {
  userId: string;
  email: string;
  name: string;
  registeredAt: string;
  lastNotifiedAt?: string;
}

export interface NotificationPublication {
  eventId: string;
  postId: string;
  authorId: string;
  title?: string;
  publishedAt: string;
  occurredAt: string;
}

export interface DigestResult {
  subscriberCount: number;
  sentCount: number;
  skippedCount: number;
  failedCount: number;
  publicationCount: number;
}
