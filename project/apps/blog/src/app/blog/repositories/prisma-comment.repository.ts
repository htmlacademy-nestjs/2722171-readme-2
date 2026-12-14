import type { Comment } from '@project/shared-types';
import { Injectable } from '@nestjs/common';
import type { Comment as CommentRecord } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CommentRepository } from './comment.repository';

@Injectable()
export class PrismaCommentRepository implements CommentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(comment: Comment): Promise<Comment> {
    const record = await this.prisma.comment.create({
      data: {
        id: comment.id,
        postId: comment.postId,
        authorId: comment.authorId,
        text: comment.text,
        createdAt: new Date(comment.createdAt),
      },
    });

    return this.toDomain(record);
  }

  async findById(id: string): Promise<Comment | null> {
    const record = await this.prisma.comment.findUnique({ where: { id } });

    return record ? this.toDomain(record) : null;
  }

  async findByPostId(
    postId: string,
    requestedLimit = 50,
    requestedPage = 1,
  ): Promise<Comment[]> {
    const limit = Math.min(50, Math.max(1, requestedLimit));
    const page = Math.max(1, requestedPage);
    const records = await this.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: (page - 1) * limit,
    });

    return records.map((record) => this.toDomain(record));
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.prisma.comment.deleteMany({ where: { id } });
    return result.count > 0;
  }

  async deleteByPostId(postId: string): Promise<void> {
    await this.prisma.comment.deleteMany({ where: { postId } });
  }

  async countByPostId(postId: string): Promise<number> {
    return this.prisma.comment.count({ where: { postId } });
  }

  private toDomain(record: CommentRecord): Comment {
    return {
      id: record.id,
      postId: record.postId,
      authorId: record.authorId,
      text: record.text,
      createdAt: record.createdAt.toISOString(),
    };
  }
}
