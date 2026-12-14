import {
  RabbitEvent,
  type PublicUser,
  type UserRegisteredEvent,
} from '@project/shared-types';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { randomUUID } from 'node:crypto';
import { NOTIFICATIONS_BROKER } from './messaging.constants';

@Injectable()
export class UserEventsPublisher {
  private readonly logger = new Logger(UserEventsPublisher.name);

  constructor(
    @Inject(NOTIFICATIONS_BROKER) private readonly client: ClientProxy,
  ) {}

  registered(user: PublicUser): void {
    const event: UserRegisteredEvent = {
      eventId: randomUUID(),
      occurredAt: new Date().toISOString(),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };

    this.client.emit(RabbitEvent.UserRegistered, event).subscribe({
      error: (error: unknown) =>
        this.logger.error('Failed to publish user.registered', error),
    });
  }
}
