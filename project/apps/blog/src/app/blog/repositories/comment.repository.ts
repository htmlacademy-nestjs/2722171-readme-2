import { Comment } from '@project/shared-types';

export abstract class CommentRepository {
  abstract create(comment: Comment): Promise<Comment>;
  abstract findById(id: string): Promise<Comment | null>;
  abstract findByPostId(
    postId: string,
    limit?: number,
    page?: number,
  ): Promise<Comment[]>;
  abstract delete(id: string): Promise<boolean>;
  abstract deleteByPostId(postId: string): Promise<void>;
  abstract countByPostId(postId: string): Promise<number>;
}
