import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PostStatus, PostType } from '@project/shared-types';
import { InMemoryCommentRepository } from '../repositories/in-memory-comment.repository';
import { InMemoryLikeRepository } from '../repositories/in-memory-like.repository';
import { InMemoryPostRepository } from '../repositories/in-memory-post.repository';
import { CommentsService } from './comments.service';
import { LikesService } from './likes.service';
import { PostsService } from './posts.service';

describe('blog services', () => {
  let posts: PostsService;
  let comments: CommentsService;
  let likes: LikesService;

  beforeEach(() => {
    const postRepository = new InMemoryPostRepository();
    const commentRepository = new InMemoryCommentRepository();
    const likeRepository = new InMemoryLikeRepository();
    posts = new PostsService(postRepository, commentRepository, likeRepository);
    comments = new CommentsService(commentRepository, postRepository);
    likes = new LikesService(likeRepository, postRepository);
  });

  it('creates, filters and updates publications', async () => {
    const created = await posts.create({
      authorId: 'author-1',
      type: PostType.Text,
      title: 'A practical NestJS microservices article',
      announcement:
        'An announcement long enough for the final validation task.',
      text: 'Article body',
      tags: [' NestJS ', 'nestjs', 'Backend'],
    });

    expect(created.tags).toEqual(['nestjs', 'backend']);
    expect(created.status).toBe(PostStatus.Published);
    await expect(posts.findMany({ search: 'microservices' })).resolves.toEqual([
      created,
    ]);

    const updated = await posts.update(created.id, {
      title: 'Updated NestJS microservices article',
      tags: ['Architecture'],
    });
    expect(updated.content).toMatchObject({
      type: PostType.Text,
      title: 'Updated NestJS microservices article',
      text: 'Article body',
    });
    expect(updated.tags).toEqual(['architecture']);
  });

  it('returns published posts by default and drafts only when requested', async () => {
    const published = await posts.create({
      authorId: 'author-1',
      type: PostType.Link,
      url: 'https://published.example.com',
    });
    const draft = await posts.create({
      authorId: 'author-1',
      type: PostType.Link,
      url: 'https://draft.example.com',
      status: PostStatus.Draft,
    });

    await expect(posts.findMany({})).resolves.toEqual([published]);
    await expect(posts.findMany({ status: PostStatus.Draft })).resolves.toEqual(
      [draft],
    );
  });

  it('rejects missing and unsupported publication types', async () => {
    await expect(
      posts.create({ authorId: 'author-1' } as never),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      posts.create({
        authorId: 'author-1',
        type: 'audio' as PostType,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('does not allow changing the publication type', async () => {
    const post = await posts.create({
      authorId: 'author-1',
      type: PostType.Link,
      url: 'https://example.com',
    });

    await expect(
      posts.update(post.id, { type: PostType.Photo }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('caps title search results at 20 publications', async () => {
    for (let index = 0; index < 21; index += 1) {
      await posts.create({
        authorId: 'author-1',
        type: PostType.Text,
        title: `Searchable publication ${index}`,
        announcement: 'Announcement',
        text: 'Body',
      });
    }

    const results = await posts.findMany({ search: 'searchable', limit: 25 });
    expect(results).toHaveLength(20);
  });

  it('tracks comments and toggles one like per user', async () => {
    const post = await posts.create({
      authorId: 'author-1',
      type: PostType.Link,
      url: 'https://example.com',
    });

    const comment = await comments.create(post.id, {
      authorId: 'author-2',
      text: 'A useful comment for this publication',
    });
    expect((await posts.findById(post.id)).commentCount).toBe(1);
    await comments.delete(post.id, comment.id);
    expect((await posts.findById(post.id)).commentCount).toBe(0);

    await expect(likes.toggle(post.id, 'author-2')).resolves.toEqual({
      liked: true,
      likeCount: 1,
    });
    await expect(likes.toggle(post.id, 'author-2')).resolves.toEqual({
      liked: false,
      likeCount: 0,
    });
    expect((await posts.findById(post.id)).likeCount).toBe(0);
  });

  it('rejects comments and likes for draft publications', async () => {
    const draft = await posts.create({
      authorId: 'author-1',
      type: PostType.Link,
      url: 'https://example.com/draft',
      status: PostStatus.Draft,
    });

    await expect(
      comments.create(draft.id, {
        authorId: 'author-2',
        text: 'This comment must not be stored',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(likes.toggle(draft.id, 'author-2')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('reposts once per user and allows changing the publication date', async () => {
    const original = await posts.create({
      authorId: 'author-1',
      type: PostType.Quote,
      quote: 'Simplicity is prerequisite for reliability.',
      quoteAuthor: 'Edsger W. Dijkstra',
      tags: ['architecture'],
    });

    const repost = await posts.repost(original.id, { authorId: 'author-2' });
    expect(repost).toMatchObject({
      authorId: 'author-2',
      originalAuthorId: 'author-1',
      originalPostId: original.id,
      isRepost: true,
      content: original.content,
      tags: original.tags,
      likeCount: 0,
      commentCount: 0,
    });

    await expect(
      posts.repost(original.id, { authorId: 'author-2' }),
    ).rejects.toBeInstanceOf(ConflictException);

    const publishedAt = '2026-12-24T12:00:00.000Z';
    await expect(
      posts.update(original.id, { publishedAt }),
    ).resolves.toMatchObject({ publishedAt });
  });

  it('deletes a publication and returns not found afterwards', async () => {
    const post = await posts.create({
      authorId: 'author-1',
      type: PostType.Photo,
      photoUrl: '/uploads/photo.png',
    });

    await posts.delete(post.id);

    await expect(posts.findById(post.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
