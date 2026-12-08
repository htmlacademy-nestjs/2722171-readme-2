import {
  PostType,
  RabbitEvent,
  type Post,
  type PostPublishedEvent,
} from '@project/shared-types';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { randomUUID } from 'node:crypto';
import { NOTIFICATIONS_BROKER } from './messaging.constants';

@Injectable()
export class PostEventsPublisher {
  private readonly logger = new Logger(PostEventsPublisher.name);

  constructor(
    @Inject(NOTIFICATIONS_BROKER) private readonly client: ClientProxy,
  ) {}

  published(post: Post): void {
    const event: PostPublishedEvent = {
      eventId: randomUUID(),
      occurredAt: new Date().toISOString(),
      postId: post.id,
      authorId: post.authorId,
      title: this.getTitle(post),
      publishedAt: post.publishedAt,
    };

    this.client.emit(RabbitEvent.PostPublished, event).subscribe({
      error: (error: unknown) =>
        this.logger.error('Failed to publish post.published', error),
    });
  }

  private getTitle(post: Post): string | undefined {
    if (
      post.content.type === PostType.Video ||
      post.content.type === PostType.Text
    ) {
      return post.content.title;
    }
    return undefined;
  }
}
