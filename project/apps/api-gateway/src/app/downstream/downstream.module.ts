import { Global, Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DownstreamService } from './downstream.service';

@Global()
@Module({
  imports: [HttpModule.register({ timeout: 30000, maxRedirects: 0 })],
  providers: [DownstreamService],
  exports: [DownstreamService],
})
export class DownstreamModule {}
