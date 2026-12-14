import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PostStatus, PostType } from '@project/shared-types';

export class PostContentResponseDto {
  @ApiProperty({ enum: PostType })
  type!: PostType;

  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional()
  videoUrl?: string;

  @ApiPropertyOptional()
  announcement?: string;

  @ApiPropertyOptional()
  text?: string;

  @ApiPropertyOptional()
  quote?: string;

  @ApiPropertyOptional()
  quoteAuthor?: string;

  @ApiPropertyOptional()
  photoUrl?: string;

  @ApiPropertyOptional()
  url?: string;

  @ApiPropertyOptional()
  description?: string;
}

export class PostResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  authorId!: string;

  @ApiPropertyOptional()
  originalAuthorId?: string;

  @ApiPropertyOptional()
  originalPostId?: string;

  @ApiProperty()
  isRepost!: boolean;

  @ApiProperty({ type: PostContentResponseDto })
  content!: PostContentResponseDto;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty({ enum: PostStatus })
  status!: PostStatus;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ format: 'date-time' })
  publishedAt!: string;

  @ApiProperty()
  likeCount!: number;

  @ApiProperty()
  commentCount!: number;
}
