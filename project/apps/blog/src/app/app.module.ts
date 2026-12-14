import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { BlogModule } from './blog/blog.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['apps/blog/prisma/.env', '.env'],
      validationSchema: Joi.object({
        PORT: Joi.number().port().default(3002),
        BLOG_DATABASE_URL: Joi.string().uri().required(),
        RABBITMQ_URI: Joi.string()
          .uri({ scheme: ['amqp', 'amqps'] })
          .required(),
        RABBITMQ_QUEUE: Joi.string().default('readme.notifications'),
      }),
    }),
    PrismaModule,
    BlogModule,
  ],
})
export class AppModule {}
