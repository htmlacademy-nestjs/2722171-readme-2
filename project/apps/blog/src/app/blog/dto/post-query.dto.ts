import { ApiPropertyOptional } from '@nestjs/swagger';
import { PostStatus, PostType } from '@project/shared-types';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class PostQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  authorId?: string;

  @ApiPropertyOptional({ enum: PostType })
  @IsOptional()
  @IsEnum(PostType)
  type?: PostType;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ enum: PostStatus })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiPropertyOptional({ description: 'Case-insensitive title search' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  search?: string;

  @ApiPropertyOptional({
    default: 25,
    maximum: 25,
    description: 'Capped at 20 when title search is used',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(25)
  limit?: number;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    enum: ['publishedAt', 'likeCount', 'commentCount'],
    default: 'publishedAt',
  })
  @IsOptional()
  @IsIn(['publishedAt', 'likeCount', 'commentCount'])
  sortBy?: 'publishedAt' | 'likeCount' | 'commentCount';
}
