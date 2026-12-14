import type { UserSubscription } from '@project/shared-types';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { SubscriptionModel } from '../schemas/subscription.schema';
import { SubscriptionRepository } from './subscription.repository';

@Injectable()
export class MongoSubscriptionRepository implements SubscriptionRepository {
  constructor(
    @InjectModel(SubscriptionModel.name)
    private readonly subscriptions: Model<SubscriptionModel>,
  ) {}

  async create(subscription: UserSubscription): Promise<boolean> {
    const result = await this.subscriptions
      .updateOne(
        {
          subscriberId: subscription.subscriberId,
          followedUserId: subscription.followedUserId,
        },
        { $setOnInsert: subscription },
        { upsert: true },
      )
      .exec();
    return result.upsertedCount > 0;
  }

  async delete(subscriberId: string, followedUserId: string): Promise<boolean> {
    const result = await this.subscriptions
      .deleteOne({ subscriberId, followedUserId })
      .exec();
    return result.deletedCount > 0;
  }

  async findBySubscriberId(subscriberId: string): Promise<UserSubscription[]> {
    const records = await this.subscriptions
      .find({ subscriberId })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return records.map((record) => ({
      subscriberId: record.subscriberId,
      followedUserId: record.followedUserId,
      createdAt: record.createdAt,
    }));
  }

  countByFollowedUserId(followedUserId: string): Promise<number> {
    return this.subscriptions.countDocuments({ followedUserId }).exec();
  }
}
