import { Post, PostContent, PostStatus } from '@project/shared-types';

export interface PostUpdate {
  content?: PostContent;
  publishedAt?: string;
  status?: PostStatus;
  tags?: string[];
}

export class PostEntity {
  private readonly state: Post;

  constructor(post: Post) {
    this.state = {
      ...post,
      content: { ...post.content },
      tags: PostEntity.normalizeTags(post.tags),
    };
  }

  static normalizeTags(tags: string[] = []): string[] {
    return [
      ...new Set(
        tags
          .map((tag) => tag.trim().toLowerCase())
          .filter((tag) => tag.length > 0),
      ),
    ];
  }

  update(update: PostUpdate): void {
    if (update.content) {
      this.state.content = { ...update.content };
    }
    if (update.status) {
      this.state.status = update.status;
    }
    if (update.publishedAt) {
      this.state.publishedAt = update.publishedAt;
    }
    if (update.tags) {
      this.state.tags = PostEntity.normalizeTags(update.tags);
    }
  }

  setCommentCount(commentCount: number): void {
    this.state.commentCount = Math.max(0, commentCount);
  }

  setLikeCount(likeCount: number): void {
    this.state.likeCount = Math.max(0, likeCount);
  }

  toObject(): Post {
    return {
      ...this.state,
      content: { ...this.state.content },
      tags: [...this.state.tags],
    };
  }
}
