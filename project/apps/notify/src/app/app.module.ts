import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import * as Joi from 'joi';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['apps/notify/.env', '.env'],
      validationSchema: Joi.object({
        PORT: Joi.number().port().default(3004),
        NOTIFY_MONGO_URI: Joi.string()
          .uri({ scheme: ['mongodb', 'mongodb+srv'] })
          .required(),
        RABBITMQ_URI: Joi.string()
          .uri({ scheme: ['amqp', 'amqps'] })
          .required(),
        RABBITMQ_QUEUE: Joi.string().default('readme.notifications'),
        SMTP_HOST: Joi.string().required(),
        SMTP_PORT: Joi.number().port().default(1025),
        SMTP_USER: Joi.string().allow('').optional(),
        SMTP_PASSWORD: Joi.string().allow('').optional(),
        SMTP_FROM: Joi.string().email().required(),
      }),
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('NOTIFY_MONGO_URI'),
      }),
    }),
    NotificationsModule,
  ],
})
export class AppModule {}
