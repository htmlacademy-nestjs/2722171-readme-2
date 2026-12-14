import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsMimeType,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateFileDto {
  @ApiProperty({ example: 'avatar.png' })
  @IsString()
  @MaxLength(255)
  public originalName!: string;

  @ApiProperty({ example: '2026/12/08/18f5f76c-avatar.png' })
  @IsString()
  @MaxLength(255)
  public fileName!: string;

  @ApiProperty({ example: 'image/png' })
  @IsMimeType()
  public mimeType!: string;

  @ApiProperty({ example: 245760, description: 'File size in bytes' })
  @IsInt()
  @Min(1)
  @Max(10 * 1024 * 1024)
  public size!: number;

  @ApiProperty({ example: '/uploads/2026/12/08/18f5f76c-avatar.png' })
  @IsString()
  @MaxLength(1024)
  public path!: string;
}
