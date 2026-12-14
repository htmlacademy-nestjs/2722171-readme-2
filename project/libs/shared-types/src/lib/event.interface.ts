import type { User } from './user.interface';

export interface UserRegisteredEvent {
  eventId: string;
  occurredAt: string;
  user: Pick<User, 'id' | 'email' | 'name'>;
}

export interface PostPublishedEvent {
  eventId: string;
  occurredAt: string;
  postId: string;
  authorId: string;
  title?: string;
  publishedAt: string;
}

export const RabbitEvent = {
  UserRegistered: 'user.registered',
  PostPublished: 'post.published',
} as const;
