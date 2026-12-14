import {
  RabbitEvent,
  type PostPublishedEvent,
  type UserRegisteredEvent,
} from '@project/shared-types';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { NotificationsService } from './notifications.service';

@Controller()
export class NotificationEventsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @EventPattern(RabbitEvent.UserRegistered)
  async onUserRegistered(
    @Payload() event: UserRegisteredEvent,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    await this.notificationsService.registerSubscriber(event);
    this.acknowledge(context);
  }

  @EventPattern(RabbitEvent.PostPublished)
  async onPostPublished(
    @Payload() event: PostPublishedEvent,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    await this.notificationsService.registerPublication(event);
    this.acknowledge(context);
  }

  private acknowledge(context: RmqContext): void {
    context.getChannelRef().ack(context.getMessage());
  }
}
