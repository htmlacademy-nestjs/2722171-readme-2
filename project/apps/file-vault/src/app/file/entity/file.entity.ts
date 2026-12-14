import { randomUUID } from 'node:crypto';
import { ApiProperty } from '@nestjs/swagger';
import type { StoredFile } from '@project/shared-types';
import type { CreateFileDto } from '../dto/create-file.dto';

export class FileEntity implements StoredFile {
  @ApiProperty({ format: 'uuid' })
  public readonly id: string;

  @ApiProperty({ example: 'avatar.png' })
  public readonly originalName: string;

  @ApiProperty({ example: '2026/12/08/18f5f76c-avatar.png' })
  public readonly fileName: string;

  @ApiProperty({ example: 'image/png' })
  public readonly mimeType: string;

  @ApiProperty({ example: 245760, description: 'File size in bytes' })
  public readonly size: number;

  @ApiProperty({ example: '/uploads/2026/12/08/18f5f76c-avatar.png' })
  public readonly path: string;

  @ApiProperty({ format: 'date-time' })
  public readonly createdAt: string;

  public constructor(data: CreateFileDto) {
    this.id = randomUUID();
    this.originalName = data.originalName;
    this.fileName = data.fileName;
    this.mimeType = data.mimeType;
    this.size = data.size;
    this.path = data.path;
    this.createdAt = new Date().toISOString();
  }

  public toObject(): StoredFile {
    return {
      id: this.id,
      originalName: this.originalName,
      fileName: this.fileName,
      mimeType: this.mimeType,
      size: this.size,
      path: this.path,
      createdAt: this.createdAt,
    };
  }
}
