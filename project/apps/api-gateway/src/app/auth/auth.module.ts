import { Module } from '@nestjs/common';
import { AccessTokenGuard } from './access-token.guard';
import { AnonymousOnlyGuard } from './anonymous-only.guard';
import { AuthController } from './auth.controller';

@Module({
  controllers: [AuthController],
  providers: [AccessTokenGuard, AnonymousOnlyGuard],
  exports: [AccessTokenGuard, AnonymousOnlyGuard],
})
export class AuthModule {}
