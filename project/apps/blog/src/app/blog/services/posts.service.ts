import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  LinkPostContent,
  PhotoPostContent,
  Post,
  PostContent,
  PostQuery,
  PostStatus,
  PostType,
  QuotePostContent,
  TextPostContent,
  VideoPostContent,
} from '@project/shared-types';
import { randomUUID } from 'node:crypto';
import { PostEventsPublisher } from '../../messaging/post-events.publisher';
import { CreatePostDto } from '../dto/create-post.dto';
import { PostQueryDto } from '../dto/post-query.dto';
import { RepostDto } from '../dto/repost.dto';
import { UpdatePostDto } from '../dto/update-post.dto';
import { CommentRepository } from '../repositories/comment.repository';
import { LikeRepository } from '../repositories/like.repository';
import { PostRepository } from '../repositories/post.repository';

@Injectable()
export class PostsService {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly commentRepository: CommentRepository,
    private readonly likeRepository: LikeRepository,
    private readonly postEventsPublisher?: PostEventsPublisher,
  ) {}

  async create(dto: CreatePostDto): Promise<Post> {
    const now = new Date().toISOString();
    const post = await this.postRepository.create({
      id: randomUUID(),
      authorId: dto.authorId,
      isRepost: false,
      content: this.buildContent(dto),
      tags: dto.tags ?? [],
      status: dto.status ?? PostStatus.Published,
      createdAt: now,
      publishedAt: now,
      likeCount: 0,
      commentCount: 0,
    });

    if (post.status === PostStatus.Published) {
      this.postEventsPublisher?.published(post);
    }

    return post;
  }

  async findById(id: string): Promise<Post> {
    const post = await this.postRepository.findById(id);
    if (!post) {
      throw new NotFoundException(`Post ${id} was not found`);
    }
    return post;
  }

  async findMany(query: PostQueryDto): Promise<Post[]> {
    const normalizedQuery = this.normalizeQuery(query);
    return this.postRepository.findMany(normalizedQuery);
  }

  count(query: PostQueryDto): Promise<number> {
    return this.postRepository.count(this.normalizeQuery(query));
  }

  async update(id: string, dto: UpdatePostDto): Promise<Post> {
    const current = await this.findById(id);
    if (dto.type && dto.type !== current.content.type) {
      throw new BadRequestException('Publication type cannot be changed');
    }
    const post = await this.postRepository.update(id, {
      content: this.hasContentChange(dto)
        ? this.buildContent(dto, current.content)
        : undefined,
      publishedAt: dto.publishedAt,
      status: dto.status,
      tags: dto.tags,
    });
    if (!post) {
      throw new NotFoundException(`Post ${id} was not found`);
    }
    if (
      current.status === PostStatus.Draft &&
      post.status === PostStatus.Published
    ) {
      this.postEventsPublisher?.published(post);
    }
    return post;
  }

  async repost(id: string, dto: RepostDto): Promise<Post> {
    const original = await this.findById(id);
    if (original.status !== PostStatus.Published) {
      throw new ForbiddenException('Only published posts can be reposted');
    }

    const originalPostId = original.originalPostId ?? original.id;
    if (await this.postRepository.findRepost(dto.authorId, originalPostId)) {
      throw new ConflictException('This publication was already reposted');
    }

    const now = new Date().toISOString();
    const repost = await this.postRepository.create({
      id: randomUUID(),
      authorId: dto.authorId,
      originalAuthorId: original.originalAuthorId ?? original.authorId,
      originalPostId,
      isRepost: true,
      content: { ...original.content },
      tags: [...original.tags],
      status: PostStatus.Published,
      createdAt: now,
      publishedAt: now,
      likeCount: 0,
      commentCount: 0,
    });

    this.postEventsPublisher?.published(repost);
    return repost;
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await Promise.all([
      this.commentRepository.deleteByPostId(id),
      this.likeRepository.deleteByPostId(id),
    ]);
    await this.postRepository.delete(id);
  }

  private hasContentChange(dto: UpdatePostDto): boolean {
    return [
      dto.type,
      dto.title,
      dto.videoUrl,
      dto.announcement,
      dto.text,
      dto.quote,
      dto.quoteAuthor,
      dto.photoUrl,
      dto.url,
      dto.description,
    ].some((value) => value !== undefined);
  }

  private normalizeQuery(query: PostQueryDto): PostQuery {
    return {
      ...query,
      status: query.status ?? PostStatus.Published,
      limit: query.limit === undefined ? undefined : Number(query.limit),
      page: query.page === undefined ? undefined : Number(query.page),
    };
  }

  private buildContent(
    dto: CreatePostDto | UpdatePostDto,
    current?: PostContent,
  ): PostContent {
    const type = dto.type ?? current?.type;

    switch (type) {
      case PostType.Video: {
        const previous = current?.type === PostType.Video ? current : undefined;
        const content: VideoPostContent = {
          type,
          title: dto.title ?? previous?.title ?? '',
          videoUrl: dto.videoUrl ?? previous?.videoUrl ?? '',
        };
        return content;
      }
      case PostType.Text: {
        const previous = current?.type === PostType.Text ? current : undefined;
        const content: TextPostContent = {
          type,
          title: dto.title ?? previous?.title ?? '',
          announcement: dto.announcement ?? previous?.announcement ?? '',
          text: dto.text ?? previous?.text ?? '',
        };
        return content;
      }
      case PostType.Quote: {
        const previous = current?.type === PostType.Quote ? current : undefined;
        const content: QuotePostContent = {
          type,
          quote: dto.quote ?? previous?.quote ?? '',
          quoteAuthor: dto.quoteAuthor ?? previous?.quoteAuthor ?? '',
        };
        return content;
      }
      case PostType.Photo: {
        const previous = current?.type === PostType.Photo ? current : undefined;
        const content: PhotoPostContent = {
          type,
          photoUrl: dto.photoUrl ?? previous?.photoUrl ?? '',
        };
        return content;
      }
      case PostType.Link: {
        const previous = current?.type === PostType.Link ? current : undefined;
        const content: LinkPostContent = {
          type,
          url: dto.url ?? previous?.url ?? '',
          description: dto.description ?? previous?.description,
        };
        return content;
      }
      default:
        throw new BadRequestException('A supported post type is required');
    }
  }
}
