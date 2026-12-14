import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { LikeRepository, ToggleLikeResult } from './like.repository';

@Injectable()
export class PrismaLikeRepository implements LikeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async toggle(postId: string, userId: string): Promise<ToggleLikeResult> {
    return this.prisma.$transaction(async (transaction) => {
      const key = { postId_userId: { postId, userId } };
      const existing = await transaction.like.findUnique({ where: key });
      let liked: boolean;

      if (existing) {
        await transaction.like.delete({ where: key });
        liked = false;
      } else {
        await transaction.like.create({ data: { postId, userId } });
        liked = true;
      }

      const likeCount = await transaction.like.count({ where: { postId } });
      return { liked, likeCount };
    });
  }

  async deleteByPostId(postId: string): Promise<void> {
    await this.prisma.like.deleteMany({ where: { postId } });
  }
}
