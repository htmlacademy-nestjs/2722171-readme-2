import {
  PostType,
  type Post,
  type PostContent,
  type PostQuery,
  type PostStatus,
} from '@project/shared-types';
import { Injectable } from '@nestjs/common';
import {
  Post as PostRecord,
  PostStatus as PrismaPostStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PostEntity, PostUpdate } from '../entities/post.entity';
import { PostRepository } from './post.repository';

@Injectable()
export class PrismaPostRepository implements PostRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(post: Post): Promise<Post> {
    const record = await this.prisma.post.create({
      data: {
        id: post.id,
        authorId: post.authorId,
        originalAuthorId: post.originalAuthorId,
        originalPostId: post.originalPostId,
        isRepost: post.isRepost,
        content: post.content as unknown as Prisma.InputJsonValue,
        searchTitle: this.getSearchableTitle(post.content),
        tags: PostEntity.normalizeTags(post.tags),
        status: post.status as PrismaPostStatus,
        createdAt: new Date(post.createdAt),
        publishedAt: new Date(post.publishedAt),
        likeCount: post.likeCount,
        commentCount: post.commentCount,
      },
    });

    return this.toDomain(record);
  }

  async findById(id: string): Promise<Post | null> {
    const record = await this.prisma.post.findUnique({ where: { id } });

    return record ? this.toDomain(record) : null;
  }

  async findRepost(
    authorId: string,
    originalPostId: string,
  ): Promise<Post | null> {
    const record = await this.prisma.post.findFirst({
      where: {
        authorId,
        originalPostId,
        isRepost: true,
      },
    });

    return record ? this.toDomain(record) : null;
  }

  async findMany(query: PostQuery): Promise<Post[]> {
    const search = query.search?.trim();
    const where = this.buildWhere(query);

    const maximum = search ? 20 : 25;
    const limit = Math.min(
      maximum,
      Math.max(1, Number(query.limit) || maximum),
    );
    const page = Math.max(1, Number(query.page) || 1);
    const sortBy = query.sortBy ?? 'publishedAt';
    const orderBy = { [sortBy]: 'desc' } as Prisma.PostOrderByWithRelationInput;
    const records = await this.prisma.post.findMany({
      where,
      orderBy,
      take: limit,
      skip: (page - 1) * limit,
    });

    return records.map((record) => this.toDomain(record));
  }

  count(query: PostQuery): Promise<number> {
    return this.prisma.post.count({ where: this.buildWhere(query) });
  }

  async update(id: string, update: PostUpdate): Promise<Post | null> {
    const data: Prisma.PostUpdateInput = {};

    if (update.content) {
      data.content = update.content as unknown as Prisma.InputJsonValue;
      data.searchTitle = this.getSearchableTitle(update.content);
    }
    if (update.status) {
      data.status = update.status as PrismaPostStatus;
    }
    if (update.publishedAt) {
      data.publishedAt = new Date(update.publishedAt);
    }
    if (update.tags) {
      data.tags = PostEntity.normalizeTags(update.tags);
    }

    try {
      const record = await this.prisma.post.update({ where: { id }, data });
      return this.toDomain(record);
    } catch (error) {
      if (this.isMissingRecord(error)) {
        return null;
      }
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.prisma.post.deleteMany({ where: { id } });
    return result.count > 0;
  }

  async setCommentCount(id: string, count: number): Promise<Post | null> {
    return this.updateCount(id, { commentCount: Math.max(0, count) });
  }

  async setLikeCount(id: string, count: number): Promise<Post | null> {
    return this.updateCount(id, { likeCount: Math.max(0, count) });
  }

  private async updateCount(
    id: string,
    data: Pick<Prisma.PostUpdateInput, 'commentCount' | 'likeCount'>,
  ): Promise<Post | null> {
    try {
      const record = await this.prisma.post.update({ where: { id }, data });
      return this.toDomain(record);
    } catch (error) {
      if (this.isMissingRecord(error)) {
        return null;
      }
      throw error;
    }
  }

  private toDomain(record: PostRecord): Post {
    return {
      id: record.id,
      authorId: record.authorId,
      originalAuthorId: record.originalAuthorId ?? undefined,
      originalPostId: record.originalPostId ?? undefined,
      isRepost: record.isRepost,
      content: record.content as unknown as PostContent,
      tags: [...record.tags],
      status: record.status as PostStatus,
      createdAt: record.createdAt.toISOString(),
      publishedAt: record.publishedAt.toISOString(),
      likeCount: record.likeCount,
      commentCount: record.commentCount,
    };
  }

  private buildWhere(query: PostQuery): Prisma.PostWhereInput {
    const search = query.search?.trim();
    const normalizedTag = query.tag?.trim().toLowerCase();
    const where: Prisma.PostWhereInput = {
      authorId: query.authorId,
      status: query.status as PrismaPostStatus | undefined,
      tags: normalizedTag ? { has: normalizedTag } : undefined,
      searchTitle: search
        ? { contains: search, mode: 'insensitive' }
        : undefined,
    };

    if (query.type) {
      where.content = { path: ['type'], equals: query.type };
    }
    return where;
  }

  private getSearchableTitle(content: PostContent): string | null {
    if (content.type === PostType.Video || content.type === PostType.Text) {
      return content.title;
    }
    return null;
  }

  private isMissingRecord(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    );
  }
}
