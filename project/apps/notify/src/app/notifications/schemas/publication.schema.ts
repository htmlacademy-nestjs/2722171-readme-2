import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

@Schema({ collection: 'notification-publications', versionKey: false })
export class PublicationModel {
  @Prop({ required: true, unique: true, index: true })
  eventId!: string;

  @Prop({ required: true, unique: true, index: true })
  postId!: string;

  @Prop({ required: true })
  authorId!: string;

  @Prop()
  title?: string;

  @Prop({ required: true })
  publishedAt!: string;

  @Prop({ required: true, index: true })
  occurredAt!: string;
}

export type PublicationDocument = HydratedDocument<PublicationModel>;
export const PublicationSchema = SchemaFactory.createForClass(PublicationModel);
