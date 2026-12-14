import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import * as Joi from 'joi';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['apps/users/.env', '.env'],
      validationSchema: Joi.object({
        PORT: Joi.number().port().default(3001),
        MONGO_URI: Joi.string()
          .uri({ scheme: ['mongodb', 'mongodb+srv'] })
          .default('mongodb://localhost:27017/readme-users'),
        JWT_ACCESS_SECRET: Joi.string().min(32).required(),
        JWT_REFRESH_SECRET: Joi.string().min(32).required(),
        JWT_ACCESS_EXPIRES_IN_SECONDS: Joi.number()
          .integer()
          .positive()
          .default(900),
        JWT_REFRESH_EXPIRES_IN_SECONDS: Joi.number()
          .integer()
          .positive()
          .default(604800),
        RABBITMQ_URI: Joi.string()
          .uri({ scheme: ['amqp', 'amqps'] })
          .required(),
        RABBITMQ_QUEUE: Joi.string().default('readme.notifications'),
      }),
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('MONGO_URI'),
      }),
    }),
    AuthModule,
  ],
})
export class AppModule {}
