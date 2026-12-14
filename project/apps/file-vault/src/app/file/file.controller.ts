import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { StoredFile } from '@project/shared-types';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateFileDto } from './dto/create-file.dto';
import { FileEntity } from './entity/file.entity';
import { FileService } from './file.service';

@ApiTags('files')
@Controller('files')
export class FileController {
  public constructor(private readonly fileService: FileService) {}

  @Post()
  @ApiOperation({ summary: 'Register metadata for a stored file' })
  @ApiCreatedResponse({ type: FileEntity })
  public create(@Body() dto: CreateFileDto): Promise<StoredFile> {
    return this.fileService.create(dto);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a JPEG or PNG file (up to 1 MB)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiCreatedResponse({ type: FileEntity })
  public upload(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<StoredFile> {
    return this.saveUpload(file);
  }

  @Post('upload/avatar')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 500 * 1024 } }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a JPEG or PNG avatar (up to 500 KB)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiCreatedResponse({ type: FileEntity })
  public uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<StoredFile> {
    return this.saveUpload(file);
  }

  private saveUpload(file: Express.Multer.File): Promise<StoredFile> {
    if (!file) {
      throw new BadRequestException('A file is required');
    }
    return this.fileService.createFromUpload(file);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get stored file metadata by id' })
  @ApiOkResponse({ type: FileEntity })
  @ApiNotFoundResponse({ description: 'File metadata was not found' })
  public getById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<StoredFile> {
    return this.fileService.getById(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete stored file metadata by id' })
  @ApiNoContentResponse({ description: 'File metadata was deleted' })
  @ApiNotFoundResponse({ description: 'File metadata was not found' })
  public deleteById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    return this.fileService.deleteById(id);
  }
}
