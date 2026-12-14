import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersGatewayController } from './users-gateway.controller';

@Module({
  imports: [AuthModule],
  controllers: [UsersGatewayController],
})
export class UsersGatewayModule {}
