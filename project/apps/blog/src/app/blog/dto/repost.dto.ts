import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class RepostDto {
  @ApiProperty({ description: 'Identifier of the user making the repost' })
  @IsUUID('4')
  authorId!: string;
}
