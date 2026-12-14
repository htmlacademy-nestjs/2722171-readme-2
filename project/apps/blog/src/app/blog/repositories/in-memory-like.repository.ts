import { Injectable } from '@nestjs/common';
import { LikeRepository, ToggleLikeResult } from './like.repository';

@Injectable()
export class InMemoryLikeRepository implements LikeRepository {
  private readonly likesByPost = new Map<string, Set<string>>();

  async toggle(postId: string, userId: string): Promise<ToggleLikeResult> {
    const users = this.likesByPost.get(postId) ?? new Set<string>();
    let liked: boolean;

    if (users.has(userId)) {
      users.delete(userId);
      liked = false;
    } else {
      users.add(userId);
      liked = true;
    }

    this.likesByPost.set(postId, users);
    return { liked, likeCount: users.size };
  }

  async deleteByPostId(postId: string): Promise<void> {
    this.likesByPost.delete(postId);
  }
}
