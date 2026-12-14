import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { FileModule } from './file/file.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['apps/file-vault/.env', '.env'],
      validationSchema: Joi.object({
        PORT: Joi.number().port().default(3003),
        FILE_UPLOAD_DIR: Joi.string().default('uploads'),
      }),
    }),
    FileModule,
  ],
})
export class AppModule {}
