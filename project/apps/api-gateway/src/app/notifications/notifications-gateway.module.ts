import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { NotificationsGatewayController } from './notifications-gateway.controller';

@Module({
  imports: [AuthModule],
  controllers: [NotificationsGatewayController],
})
export class NotificationsGatewayModule {}
