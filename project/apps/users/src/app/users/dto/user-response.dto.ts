import type { PublicUser } from '@project/shared-types';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDto implements PublicUser {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'student@example.com' })
  email!: string;

  @ApiProperty({ example: 'Вадим Матвеев' })
  name!: string;

  @ApiPropertyOptional({ example: '/uploads/avatar.png' })
  avatarUrl?: string;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiPropertyOptional({ example: 0 })
  postCount?: number;

  @ApiPropertyOptional({ example: 0 })
  subscriberCount?: number;
}
