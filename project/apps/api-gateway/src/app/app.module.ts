import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import * as Joi from 'joi';
import { AuthModule } from './auth/auth.module';
import { DownstreamModule } from './downstream/downstream.module';
import { FilesGatewayModule } from './files/files-gateway.module';
import { NotificationsGatewayModule } from './notifications/notifications-gateway.module';
import { PostsGatewayModule } from './posts/posts-gateway.module';
import { UsersGatewayModule } from './users/users-gateway.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['apps/api-gateway/.env', '.env'],
      validationSchema: Joi.object({
        PORT: Joi.number().port().default(3000),
        JWT_ACCESS_SECRET: Joi.string().min(32).required(),
        USERS_SERVICE_URL: Joi.string().uri().required(),
        BLOG_SERVICE_URL: Joi.string().uri().required(),
        FILES_SERVICE_URL: Joi.string().uri().required(),
        NOTIFY_SERVICE_URL: Joi.string().uri().required(),
      }),
    }),
    JwtModule.register({ global: true }),
    DownstreamModule,
    AuthModule,
    UsersGatewayModule,
    PostsGatewayModule,
    FilesGatewayModule,
    NotificationsGatewayModule,
  ],
})
export class AppModule {}
