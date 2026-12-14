import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PostsGatewayController } from './posts-gateway.controller';

@Module({
  imports: [AuthModule],
  controllers: [PostsGatewayController],
})
export class PostsGatewayModule {}
