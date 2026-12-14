import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MessagingModule } from '../messaging/messaging.module';
import { UserRepository } from './repositories/user.repository';
import { MongoUserRepository } from './repositories/mongo-user.repository';
import { MongoSubscriptionRepository } from './repositories/mongo-subscription.repository';
import { SubscriptionRepository } from './repositories/subscription.repository';
import {
  SubscriptionModel,
  SubscriptionSchema,
} from './schemas/subscription.schema';
import { UserModel, UserSchema } from './schemas/user.schema';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    MessagingModule,
    MongooseModule.forFeature([
      {
        name: UserModel.name,
        schema: UserSchema,
      },
      {
        name: SubscriptionModel.name,
        schema: SubscriptionSchema,
      },
    ]),
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    MongoUserRepository,
    MongoSubscriptionRepository,
    {
      provide: UserRepository,
      useExisting: MongoUserRepository,
    },
    {
      provide: SubscriptionRepository,
      useExisting: MongoSubscriptionRepository,
    },
  ],
  exports: [UsersService],
})
export class UsersModule {}
