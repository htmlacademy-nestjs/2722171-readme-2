import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostStatus } from '@project/shared-types';
import {
  LikeRepository,
  ToggleLikeResult,
} from '../repositories/like.repository';
import { PostRepository } from '../repositories/post.repository';

@Injectable()
export class LikesService {
  constructor(
    private readonly likeRepository: LikeRepository,
    private readonly postRepository: PostRepository,
  ) {}

  async toggle(postId: string, userId: string): Promise<ToggleLikeResult> {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new NotFoundException(`Post ${postId} was not found`);
    }
    if (post.status !== PostStatus.Published) {
      throw new ForbiddenException('Draft posts cannot receive likes');
    }
    const result = await this.likeRepository.toggle(postId, userId);
    await this.postRepository.setLikeCount(postId, result.likeCount);
    return result;
  }
}
