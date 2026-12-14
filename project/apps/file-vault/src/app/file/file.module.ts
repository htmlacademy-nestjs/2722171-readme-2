import { BadRequestException, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { FileController } from './file.controller';
import { FileService } from './file.service';
import { FileRepository } from './repository/file.repository';
import { InMemoryFileRepository } from './repository/in-memory-file.repository';

@Module({
  imports: [
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uploadDirectory = resolve(
          configService.getOrThrow<string>('FILE_UPLOAD_DIR'),
        );
        mkdirSync(uploadDirectory, { recursive: true });
        return {
          storage: diskStorage({
            destination: uploadDirectory,
            filename: (_request, file, callback) =>
              callback(
                null,
                `${randomUUID()}${extname(file.originalname).toLowerCase()}`,
              ),
          }),
          limits: { fileSize: 1024 * 1024 },
          fileFilter: (
            _request: Express.Request,
            file: Express.Multer.File,
            callback: (error: Error | null, acceptFile: boolean) => void,
          ) => {
            if (!['image/jpeg', 'image/png'].includes(file.mimetype)) {
              callback(
                new BadRequestException('Only JPEG and PNG files are allowed'),
                false,
              );
              return;
            }
            callback(null, true);
          },
        };
      },
    }),
  ],
  controllers: [FileController],
  providers: [
    FileService,
    {
      provide: FileRepository,
      useClass: InMemoryFileRepository,
    },
  ],
})
export class FileModule {}
