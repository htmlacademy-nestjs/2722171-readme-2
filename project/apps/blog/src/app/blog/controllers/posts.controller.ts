import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreatePostDto } from '../dto/create-post.dto';
import { PostQueryDto } from '../dto/post-query.dto';
import { PostResponseDto } from '../dto/post-response.dto';
import { RepostDto } from '../dto/repost.dto';
import { UpdatePostDto } from '../dto/update-post.dto';
import { PostsService } from '../services/posts.service';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a publication' })
  @ApiCreatedResponse({
    description: 'Publication created',
    type: PostResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Unsupported or missing post type' })
  create(@Body() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List publications with optional filters' })
  @ApiOkResponse({
    description: 'Published publications by default; up to 20 search hits',
    type: PostResponseDto,
    isArray: true,
  })
  findMany(@Query() query: PostQueryDto) {
    return this.postsService.findMany(query);
  }

  @Get('count')
  @ApiOperation({ summary: 'Count publications matching filters' })
  @ApiOkResponse({ description: 'Matching publication count' })
  async count(@Query() query: PostQueryDto): Promise<{ count: number }> {
    return { count: await this.postsService.count(query) };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get publication details' })
  @ApiOkResponse({ description: 'Publication details', type: PostResponseDto })
  @ApiNotFoundResponse({ description: 'Publication not found' })
  findById(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.postsService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a publication' })
  @ApiOkResponse({ description: 'Publication updated', type: PostResponseDto })
  @ApiBadRequestResponse({ description: 'Unsupported post type' })
  @ApiNotFoundResponse({ description: 'Publication not found' })
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postsService.update(id, dto);
  }

  @Post(':id/repost')
  @ApiOperation({ summary: 'Repost a published publication' })
  @ApiCreatedResponse({ description: 'Repost created', type: PostResponseDto })
  @ApiNotFoundResponse({ description: 'Original publication not found' })
  @ApiForbiddenResponse({ description: 'Draft publication cannot be reposted' })
  @ApiConflictResponse({ description: 'User already reposted the publication' })
  repost(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: RepostDto,
  ) {
    return this.postsService.repost(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a publication and its discussion' })
  @ApiNoContentResponse({ description: 'Publication deleted' })
  @ApiNotFoundResponse({ description: 'Publication not found' })
  delete(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.postsService.delete(id);
  }
}
