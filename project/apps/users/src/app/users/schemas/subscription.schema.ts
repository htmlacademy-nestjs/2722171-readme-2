import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

@Schema({ collection: 'user-subscriptions', versionKey: false })
export class SubscriptionModel {
  @Prop({ required: true, index: true })
  subscriberId!: string;

  @Prop({ required: true, index: true })
  followedUserId!: string;

  @Prop({ required: true })
  createdAt!: string;
}

export type SubscriptionDocument = HydratedDocument<SubscriptionModel>;
export const SubscriptionSchema =
  SchemaFactory.createForClass(SubscriptionModel);
SubscriptionSchema.index(
  { subscriberId: 1, followedUserId: 1 },
  { unique: true },
);
