import { Injectable } from '@nestjs/common';
import { Comment } from '@project/shared-types';
import { CommentEntity } from '../entities/comment.entity';
import { CommentRepository } from './comment.repository';

@Injectable()
export class InMemoryCommentRepository implements CommentRepository {
  private readonly comments = new Map<string, CommentEntity>();

  async create(comment: Comment): Promise<Comment> {
    const entity = new CommentEntity(comment);
    this.comments.set(comment.id, entity);
    return entity.toObject();
  }

  async findById(id: string): Promise<Comment | null> {
    return this.comments.get(id)?.toObject() ?? null;
  }

  async findByPostId(
    postId: string,
    requestedLimit = 50,
    requestedPage = 1,
  ): Promise<Comment[]> {
    const limit = Math.min(50, Math.max(1, requestedLimit));
    const page = Math.max(1, requestedPage);
    const comments = [...this.comments.values()]
      .map((comment) => comment.toObject())
      .filter((comment) => comment.postId === postId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    const offset = (page - 1) * limit;
    return comments.slice(offset, offset + limit);
  }

  async delete(id: string): Promise<boolean> {
    return this.comments.delete(id);
  }

  async deleteByPostId(postId: string): Promise<void> {
    for (const [id, entity] of this.comments.entries()) {
      if (entity.toObject().postId === postId) {
        this.comments.delete(id);
      }
    }
  }

  async countByPostId(postId: string): Promise<number> {
    return [...this.comments.values()].filter(
      (comment) => comment.toObject().postId === postId,
    ).length;
  }
}
