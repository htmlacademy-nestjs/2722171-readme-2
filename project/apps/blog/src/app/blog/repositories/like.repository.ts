export interface ToggleLikeResult {
  liked: boolean;
  likeCount: number;
}

export abstract class LikeRepository {
  abstract toggle(postId: string, userId: string): Promise<ToggleLikeResult>;
  abstract deleteByPostId(postId: string): Promise<void>;
}
