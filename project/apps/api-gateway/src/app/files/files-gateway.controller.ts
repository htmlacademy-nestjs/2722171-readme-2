import type { StoredFile } from '@project/shared-types';
import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { DownstreamService } from '../downstream/downstream.service';

@ApiTags('files')
@Controller('files')
export class FilesGatewayController {
  constructor(private readonly downstream: DownstreamService) {}

  @Post('upload')
  @UseGuards(AccessTokenGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 1024 * 1024 },
    }),
  )
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a JPEG or PNG image (up to 1 MB)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiCreatedResponse({ description: 'Stored file metadata' })
  upload(@UploadedFile() file: Express.Multer.File): Promise<StoredFile> {
    return this.forwardUpload(file, '/api/files/upload');
  }

  @Post('upload/avatar')
  @UseGuards(AccessTokenGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 500 * 1024 },
    }),
  )
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a JPEG or PNG avatar (up to 500 KB)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiCreatedResponse({ description: 'Stored avatar metadata' })
  uploadAvatar(@UploadedFile() file: Express.Multer.File): Promise<StoredFile> {
    return this.forwardUpload(file, '/api/files/upload/avatar');
  }

  private forwardUpload(
    file: Express.Multer.File,
    path: string,
  ): Promise<StoredFile> {
    if (!file) {
      throw new BadRequestException('A file is required');
    }
    const mimeType = this.detectImageMimeType(file.buffer);
    if (!mimeType) {
      throw new BadRequestException('Only JPEG and PNG files are allowed');
    }

    const formData = new FormData();
    formData.append(
      'file',
      new Blob([new Uint8Array(file.buffer)], { type: mimeType }),
      file.originalname,
    );
    return this.downstream.request('files', 'POST', path, formData);
  }

  private detectImageMimeType(buffer: Buffer): string | null {
    const isPng =
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    if (isPng) {
      return 'image/png';
    }
    const isJpeg =
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
    return isJpeg ? 'image/jpeg' : null;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get stored file metadata' })
  getById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<StoredFile> {
    return this.downstream.request('files', 'GET', `/api/files/${id}`);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a stored file' })
  @ApiNoContentResponse({ description: 'File deleted' })
  delete(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    return this.downstream.request('files', 'DELETE', `/api/files/${id}`);
  }
}
