import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FilesGatewayController } from './files-gateway.controller';

@Module({
  imports: [AuthModule],
  controllers: [FilesGatewayController],
})
export class FilesGatewayModule {}
