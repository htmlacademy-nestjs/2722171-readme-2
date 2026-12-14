import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type {
  NotificationPublication,
  NotificationSubscriber,
} from '../notification.types';
import { PublicationModel } from '../schemas/publication.schema';
import { SubscriberModel } from '../schemas/subscriber.schema';
import { NotificationRepository } from './notification.repository';

@Injectable()
export class MongoNotificationRepository implements NotificationRepository {
  constructor(
    @InjectModel(SubscriberModel.name)
    private readonly subscribers: Model<SubscriberModel>,
    @InjectModel(PublicationModel.name)
    private readonly publications: Model<PublicationModel>,
  ) {}

  async upsertSubscriber(subscriber: NotificationSubscriber): Promise<void> {
    await this.subscribers
      .updateOne(
        { userId: subscriber.userId },
        {
          $set: { email: subscriber.email, name: subscriber.name },
          $setOnInsert: {
            userId: subscriber.userId,
            registeredAt: subscriber.registeredAt,
          },
        },
        { upsert: true },
      )
      .exec();
  }

  async savePublication(publication: NotificationPublication): Promise<void> {
    await this.publications
      .updateOne(
        { eventId: publication.eventId },
        { $setOnInsert: publication },
        { upsert: true },
      )
      .exec();
  }

  async findSubscribers(): Promise<NotificationSubscriber[]> {
    const records = await this.subscribers.find().lean().exec();
    return records.map((record) => ({
      userId: record.userId,
      email: record.email,
      name: record.name,
      registeredAt: record.registeredAt,
      lastNotifiedAt: record.lastNotifiedAt,
    }));
  }

  async findPublicationsAfter(
    timestamp: string,
  ): Promise<NotificationPublication[]> {
    const records = await this.publications
      .find({ occurredAt: { $gt: timestamp } })
      .sort({ occurredAt: 1 })
      .lean()
      .exec();

    return records.map((record) => ({
      eventId: record.eventId,
      postId: record.postId,
      authorId: record.authorId,
      title: record.title,
      publishedAt: record.publishedAt,
      occurredAt: record.occurredAt,
    }));
  }

  async markDelivered(userId: string, timestamp: string): Promise<void> {
    await this.subscribers
      .updateOne({ userId }, { $set: { lastNotifiedAt: timestamp } })
      .exec();
  }
}
