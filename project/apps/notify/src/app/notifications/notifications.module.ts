import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DigestMailer } from './mail/digest-mailer';
import { SmtpDigestMailer } from './mail/smtp-digest.mailer';
import { NotificationEventsController } from './notification-events.controller';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { MongoNotificationRepository } from './repositories/mongo-notification.repository';
import { NotificationRepository } from './repositories/notification.repository';
import {
  PublicationModel,
  PublicationSchema,
} from './schemas/publication.schema';
import { SubscriberModel, SubscriberSchema } from './schemas/subscriber.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SubscriberModel.name, schema: SubscriberSchema },
      { name: PublicationModel.name, schema: PublicationSchema },
    ]),
  ],
  controllers: [NotificationsController, NotificationEventsController],
  providers: [
    NotificationsService,
    MongoNotificationRepository,
    SmtpDigestMailer,
    {
      provide: NotificationRepository,
      useExisting: MongoNotificationRepository,
    },
    { provide: DigestMailer, useExisting: SmtpDigestMailer },
  ],
})
export class NotificationsModule {}
