import { PostStatus, PostType } from '@project/shared-types';
import { PostEntity } from './post.entity';

describe('PostEntity', () => {
  it('normalizes and deduplicates tags without mutating callers', () => {
    const sourceTags = [' NestJS ', 'nestjs', 'MICROSERVICES'];
    const entity = new PostEntity({
      id: 'post-id',
      authorId: 'user-id',
      isRepost: false,
      content: {
        type: PostType.Link,
        url: 'https://example.com',
      },
      tags: sourceTags,
      status: PostStatus.Published,
      createdAt: '2026-12-08T00:00:00.000Z',
      publishedAt: '2026-12-08T00:00:00.000Z',
      likeCount: 0,
      commentCount: 0,
    });

    sourceTags.push('changed-after-creation');

    expect(entity.toObject().tags).toEqual(['nestjs', 'microservices']);
  });
});
