import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { MessagingModule } from '../messaging/messaging.module';
import { CommentsController } from './controllers/comments.controller';
import { LikesController } from './controllers/likes.controller';
import { PostsController } from './controllers/posts.controller';
import { CommentRepository } from './repositories/comment.repository';
import { LikeRepository } from './repositories/like.repository';
import { PostRepository } from './repositories/post.repository';
import { PrismaCommentRepository } from './repositories/prisma-comment.repository';
import { PrismaLikeRepository } from './repositories/prisma-like.repository';
import { PrismaPostRepository } from './repositories/prisma-post.repository';
import { CommentsService } from './services/comments.service';
import { LikesService } from './services/likes.service';
import { PostsService } from './services/posts.service';

@Module({
  imports: [PrismaModule, MessagingModule],
  controllers: [PostsController, CommentsController, LikesController],
  providers: [
    PostsService,
    CommentsService,
    LikesService,
    PrismaPostRepository,
    PrismaCommentRepository,
    PrismaLikeRepository,
    { provide: PostRepository, useExisting: PrismaPostRepository },
    { provide: CommentRepository, useExisting: PrismaCommentRepository },
    { provide: LikeRepository, useExisting: PrismaLikeRepository },
  ],
})
export class BlogModule {}
