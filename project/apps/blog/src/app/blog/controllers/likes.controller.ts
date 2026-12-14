import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import {
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ToggleLikeDto } from '../dto/toggle-like.dto';
import { LikesService } from '../services/likes.service';

@ApiTags('likes')
@Controller('posts/:postId/likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post('toggle')
  @ApiOperation({ summary: 'Add or remove the current user like' })
  @ApiOkResponse({ description: 'Current like state and total count' })
  @ApiNotFoundResponse({ description: 'Publication not found' })
  @ApiForbiddenResponse({
    description: 'Draft publication cannot receive likes',
  })
  toggle(
    @Param('postId', new ParseUUIDPipe({ version: '4' })) postId: string,
    @Body() dto: ToggleLikeDto,
  ) {
    return this.likesService.toggle(postId, dto.userId);
  }
}
