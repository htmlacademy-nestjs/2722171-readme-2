import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PostStatus, PostType } from '@project/shared-types';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class CreatePostDto {
  @ApiProperty({ description: 'Identifier of the author' })
  @IsUUID('4')
  authorId!: string;

  @ApiProperty({ enum: PostType })
  @IsEnum(PostType)
  type!: PostType;

  @ApiPropertyOptional({ enum: PostStatus, default: PostStatus.Published })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiPropertyOptional({ type: [String], maxItems: 8 })
  @IsOptional()
  @Transform(({ value }) =>
    Array.isArray(value)
      ? [
          ...new Set(
            value.map((tag: unknown) =>
              typeof tag === 'string' ? tag.trim().toLowerCase() : tag,
            ),
          ),
        ]
      : value,
  )
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  @MinLength(3, { each: true })
  @MaxLength(10, { each: true })
  @Matches(/^[a-zа-яё][a-zа-яё0-9-]*$/iu, { each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Video/text post title' })
  @ValidateIf(
    (dto: CreatePostDto) =>
      dto.type === PostType.Video || dto.type === PostType.Text,
  )
  @IsString()
  @MinLength(20)
  @MaxLength(50)
  title?: string;

  @ApiPropertyOptional({ description: 'YouTube URL for a video post' })
  @ValidateIf((dto: CreatePostDto) => dto.type === PostType.Video)
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @Matches(/^https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\//i)
  videoUrl?: string;

  @ApiPropertyOptional({ description: 'Short announcement for a text post' })
  @ValidateIf((dto: CreatePostDto) => dto.type === PostType.Text)
  @IsString()
  @MinLength(50)
  @MaxLength(255)
  announcement?: string;

  @ApiPropertyOptional({ description: 'Body of a text post' })
  @ValidateIf((dto: CreatePostDto) => dto.type === PostType.Text)
  @IsString()
  @MinLength(100)
  @MaxLength(1024)
  text?: string;

  @ApiPropertyOptional({ description: 'Quote text' })
  @ValidateIf((dto: CreatePostDto) => dto.type === PostType.Quote)
  @IsString()
  @MinLength(20)
  @MaxLength(300)
  quote?: string;

  @ApiPropertyOptional({ description: 'Quote author' })
  @ValidateIf((dto: CreatePostDto) => dto.type === PostType.Quote)
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  quoteAuthor?: string;

  @ApiPropertyOptional({ description: 'Stored image URL for a photo post' })
  @ValidateIf((dto: CreatePostDto) => dto.type === PostType.Photo)
  @IsString()
  @MaxLength(255)
  photoUrl?: string;

  @ApiPropertyOptional({ description: 'URL for a link post' })
  @ValidateIf((dto: CreatePostDto) => dto.type === PostType.Link)
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  url?: string;

  @ApiPropertyOptional({ description: 'Optional link description' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string;
}
