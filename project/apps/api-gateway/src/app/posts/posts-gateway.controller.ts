import type {
  Comment,
  JwtPayload,
  Post as BlogPost,
  PublicUser,
} from '@project/shared-types';
import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpException,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { DownstreamService } from '../downstream/downstream.service';

type PostWithAuthor = BlogPost & { author: PublicUser | null };

@ApiTags('posts')
@Controller('posts')
export class PostsGatewayController {
  constructor(private readonly downstream: DownstreamService) {}

  @Get()
  @ApiOperation({ summary: 'List published posts with author details' })
  @ApiOkResponse({ description: 'Up to 25 aggregated publications' })
  async findMany(
    @Query() query: Record<string, unknown>,
  ): Promise<PostWithAuthor[]> {
    const posts = await this.downstream.request<BlogPost[]>(
      'blog',
      'GET',
      '/api/posts',
      undefined,
      { ...query, status: 'published' },
    );
    return this.attachAuthors(posts);
  }

  @Get('drafts/me')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List current user drafts' })
  async findDrafts(
    @CurrentUser() currentUser: JwtPayload,
    @Query() query: Record<string, unknown>,
  ): Promise<PostWithAuthor[]> {
    const posts = await this.downstream.request<BlogPost[]>(
      'blog',
      'GET',
      '/api/posts',
      undefined,
      { ...query, authorId: currentUser.sub, status: 'draft' },
    );
    return this.attachAuthors(posts);
  }

  @Post()
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a post as the current user' })
  @ApiCreatedResponse({ description: 'Post created' })
  async create(
    @CurrentUser() currentUser: JwtPayload,
    @Body() body: Record<string, unknown>,
  ): Promise<PostWithAuthor> {
    const post = await this.downstream.request<BlogPost>(
      'blog',
      'POST',
      '/api/posts',
      { ...body, authorId: currentUser.sub },
    );
    return this.attachAuthor(post);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get post details with author information' })
  getById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<PostWithAuthor> {
    return this.getDetailedPost(id);
  }

  @Patch(':id')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a post owned by the current user' })
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @CurrentUser() currentUser: JwtPayload,
    @Body() body: Record<string, unknown>,
  ): Promise<PostWithAuthor> {
    await this.ensurePostOwner(id, currentUser.sub);
    const post = await this.downstream.request<BlogPost>(
      'blog',
      'PATCH',
      `/api/posts/${id}`,
      body,
    );
    return this.attachAuthor(post);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a post owned by the current user' })
  @ApiNoContentResponse({ description: 'Post deleted' })
  async delete(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<void> {
    await this.ensurePostOwner(id, currentUser.sub);
    return this.downstream.request('blog', 'DELETE', `/api/posts/${id}`);
  }

  @Post(':id/repost')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Repost a publication as the current user' })
  async repost(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<PostWithAuthor> {
    const post = await this.downstream.request<BlogPost>(
      'blog',
      'POST',
      `/api/posts/${id}/repost`,
      { authorId: currentUser.sub },
    );
    return this.attachAuthor(post);
  }

  @Get(':id/comments')
  @ApiOperation({ summary: 'List paginated comments' })
  findComments(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Query() query: Record<string, unknown>,
  ): Promise<Comment[]> {
    return this.downstream.request(
      'blog',
      'GET',
      `/api/posts/${id}/comments`,
      undefined,
      query,
    );
  }

  @Post(':id/comments')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Comment as the current user' })
  createComment(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @CurrentUser() currentUser: JwtPayload,
    @Body() body: Record<string, unknown>,
  ): Promise<Comment> {
    return this.downstream.request(
      'blog',
      'POST',
      `/api/posts/${id}/comments`,
      { ...body, authorId: currentUser.sub },
    );
  }

  @Delete(':postId/comments/:commentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a comment owned by the current user' })
  async deleteComment(
    @Param('postId', new ParseUUIDPipe({ version: '4' })) postId: string,
    @Param('commentId', new ParseUUIDPipe({ version: '4' })) commentId: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<void> {
    const comment = await this.downstream.request<Comment>(
      'blog',
      'GET',
      `/api/posts/${postId}/comments/${commentId}`,
    );
    if (comment.authorId !== currentUser.sub) {
      throw new ForbiddenException('Only the comment author may delete it');
    }
    return this.downstream.request(
      'blog',
      'DELETE',
      `/api/posts/${postId}/comments/${commentId}`,
    );
  }

  @Post(':id/likes/toggle')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle the current user like' })
  toggleLike(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @CurrentUser() currentUser: JwtPayload,
  ): Promise<{ liked: boolean; likeCount: number }> {
    return this.downstream.request(
      'blog',
      'POST',
      `/api/posts/${id}/likes/toggle`,
      { userId: currentUser.sub },
    );
  }

  private async getDetailedPost(id: string): Promise<PostWithAuthor> {
    const post = await this.downstream.request<BlogPost>(
      'blog',
      'GET',
      `/api/posts/${id}`,
    );
    return this.attachAuthor(post);
  }

  private async attachAuthor(post: BlogPost): Promise<PostWithAuthor> {
    const author = await this.findAuthor(post.authorId);
    return { ...post, author };
  }

  private async attachAuthors(posts: BlogPost[]): Promise<PostWithAuthor[]> {
    const authors = new Map<string, PublicUser | null>();
    await Promise.all(
      [...new Set(posts.map((post) => post.authorId))].map(async (authorId) => {
        authors.set(authorId, await this.findAuthor(authorId));
      }),
    );
    return posts.map((post) => ({
      ...post,
      author: authors.get(post.authorId) ?? null,
    }));
  }

  private async findAuthor(authorId: string): Promise<PublicUser | null> {
    try {
      return await this.downstream.request<PublicUser>(
        'users',
        'GET',
        `/api/users/${authorId}`,
      );
    } catch (error) {
      if (error instanceof HttpException && error.getStatus() === 404) {
        return null;
      }
      throw error;
    }
  }

  private async ensurePostOwner(id: string, userId: string): Promise<void> {
    const post = await this.downstream.request<BlogPost>(
      'blog',
      'GET',
      `/api/posts/${id}`,
    );
    if (post.authorId !== userId) {
      throw new ForbiddenException('Only the post author may modify it');
    }
  }
}
