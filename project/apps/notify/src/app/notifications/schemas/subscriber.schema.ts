import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

@Schema({ collection: 'notification-subscribers', versionKey: false })
export class SubscriberModel {
  @Prop({ required: true, unique: true, index: true })
  userId!: string;

  @Prop({ required: true, lowercase: true })
  email!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  registeredAt!: string;

  @Prop()
  lastNotifiedAt?: string;
}

export type SubscriberDocument = HydratedDocument<SubscriberModel>;
export const SubscriberSchema = SchemaFactory.createForClass(SubscriberModel);
