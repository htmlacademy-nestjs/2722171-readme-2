import { Post, PostQuery } from '@project/shared-types';
import { PostUpdate } from '../entities/post.entity';

export abstract class PostRepository {
  abstract create(post: Post): Promise<Post>;
  abstract findById(id: string): Promise<Post | null>;
  abstract findRepost(
    authorId: string,
    originalPostId: string,
  ): Promise<Post | null>;
  abstract findMany(query: PostQuery): Promise<Post[]>;
  abstract count(query: PostQuery): Promise<number>;
  abstract update(id: string, update: PostUpdate): Promise<Post | null>;
  abstract delete(id: string): Promise<boolean>;
  abstract setCommentCount(id: string, count: number): Promise<Post | null>;
  abstract setLikeCount(id: string, count: number): Promise<Post | null>;
}
