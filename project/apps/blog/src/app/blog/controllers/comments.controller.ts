import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { CommentQueryDto } from '../dto/comment-query.dto';
import { CommentsService } from '../services/comments.service';

@ApiTags('comments')
@Controller('posts/:postId/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: 'Comment on a publication' })
  @ApiCreatedResponse({ description: 'Comment created' })
  @ApiNotFoundResponse({ description: 'Publication not found' })
  @ApiForbiddenResponse({
    description: 'Draft publication cannot be discussed',
  })
  create(
    @Param('postId', new ParseUUIDPipe({ version: '4' })) postId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(postId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List the latest publication comments' })
  @ApiOkResponse({ description: 'Up to 50 comments' })
  @ApiNotFoundResponse({ description: 'Publication not found' })
  @ApiForbiddenResponse({
    description: 'Draft publication cannot be discussed',
  })
  findMany(
    @Param('postId', new ParseUUIDPipe({ version: '4' })) postId: string,
    @Query() query: CommentQueryDto,
  ) {
    return this.commentsService.findByPostId(postId, query);
  }

  @Get(':commentId')
  @ApiOperation({ summary: 'Get a publication comment by identifier' })
  @ApiOkResponse({ description: 'Comment details' })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  findById(
    @Param('postId', new ParseUUIDPipe({ version: '4' })) postId: string,
    @Param('commentId', new ParseUUIDPipe({ version: '4' })) commentId: string,
  ) {
    return this.commentsService.findById(postId, commentId);
  }

  @Delete(':commentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a comment' })
  @ApiNoContentResponse({ description: 'Comment deleted' })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  @ApiForbiddenResponse({
    description: 'Draft publication cannot be discussed',
  })
  delete(
    @Param('postId', new ParseUUIDPipe({ version: '4' })) postId: string,
    @Param('commentId', new ParseUUIDPipe({ version: '4' })) commentId: string,
  ) {
    return this.commentsService.delete(postId, commentId);
  }
}
