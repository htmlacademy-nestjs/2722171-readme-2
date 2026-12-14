import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Comment, Post, PostStatus } from '@project/shared-types';
import { randomUUID } from 'node:crypto';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { CommentQueryDto } from '../dto/comment-query.dto';
import { CommentRepository } from '../repositories/comment.repository';
import { PostRepository } from '../repositories/post.repository';

@Injectable()
export class CommentsService {
  constructor(
    private readonly commentRepository: CommentRepository,
    private readonly postRepository: PostRepository,
  ) {}

  async create(postId: string, dto: CreateCommentDto): Promise<Comment> {
    await this.ensurePostIsPublished(postId);
    const comment = await this.commentRepository.create({
      id: randomUUID(),
      postId,
      authorId: dto.authorId,
      text: dto.text,
      createdAt: new Date().toISOString(),
    });
    await this.syncCount(postId);
    return comment;
  }

  async findByPostId(
    postId: string,
    query: CommentQueryDto = {},
  ): Promise<Comment[]> {
    await this.ensurePostIsPublished(postId);
    return this.commentRepository.findByPostId(postId, query.limit, query.page);
  }

  async findById(postId: string, commentId: string): Promise<Comment> {
    await this.ensurePostIsPublished(postId);
    const comment = await this.commentRepository.findById(commentId);
    if (!comment || comment.postId !== postId) {
      throw new NotFoundException(`Comment ${commentId} was not found`);
    }
    return comment;
  }

  async delete(postId: string, commentId: string): Promise<void> {
    await this.ensurePostIsPublished(postId);
    const comment = await this.commentRepository.findById(commentId);
    if (!comment || comment.postId !== postId) {
      throw new NotFoundException(`Comment ${commentId} was not found`);
    }
    await this.commentRepository.delete(commentId);
    await this.syncCount(postId);
  }

  private async ensurePostIsPublished(postId: string): Promise<Post> {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new NotFoundException(`Post ${postId} was not found`);
    }
    if (post.status !== PostStatus.Published) {
      throw new ForbiddenException('Draft posts cannot be discussed');
    }
    return post;
  }

  private async syncCount(postId: string): Promise<void> {
    const count = await this.commentRepository.countByPostId(postId);
    await this.postRepository.setCommentCount(postId, count);
  }
}
