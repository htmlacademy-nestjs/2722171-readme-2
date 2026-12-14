import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StoredFile } from '@project/shared-types';
import { unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { CreateFileDto } from './dto/create-file.dto';
import { FileEntity } from './entity/file.entity';
import { FileRepository } from './repository/file.repository';

interface UploadedFileData {
  originalname: string;
  filename: string;
  mimetype: string;
  size: number;
}

@Injectable()
export class FileService {
  public constructor(
    private readonly fileRepository: FileRepository,
    private readonly configService?: ConfigService,
  ) {}

  public async create(dto: CreateFileDto): Promise<StoredFile> {
    return this.fileRepository.save(new FileEntity(dto).toObject());
  }

  public createFromUpload(file: UploadedFileData): Promise<StoredFile> {
    return this.create({
      originalName: file.originalname,
      fileName: file.filename,
      mimeType: file.mimetype,
      size: file.size,
      path: `/uploads/${file.filename}`,
    });
  }

  public async getById(id: string): Promise<StoredFile> {
    const file = await this.fileRepository.findById(id);

    if (!file) {
      throw new NotFoundException(`File with id ${id} was not found`);
    }

    return file;
  }

  public async deleteById(id: string): Promise<void> {
    const file = await this.getById(id);
    const deleted = await this.fileRepository.deleteById(id);

    if (!deleted) {
      throw new NotFoundException(`File with id ${id} was not found`);
    }

    const uploadDirectory = this.configService?.get<string>(
      'FILE_UPLOAD_DIR',
      'uploads',
    );
    try {
      await unlink(resolve(uploadDirectory ?? 'uploads', file.fileName));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
    }
  }
}
