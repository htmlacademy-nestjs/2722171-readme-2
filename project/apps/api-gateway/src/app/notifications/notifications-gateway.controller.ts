import { Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { DownstreamService } from '../downstream/downstream.service';

interface DigestResult {
  subscriberCount: number;
  sentCount: number;
  skippedCount: number;
  failedCount: number;
  publicationCount: number;
}

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsGatewayController {
  constructor(private readonly downstream: DownstreamService) {}

  @Post('digest')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start sending queued publication digests' })
  @ApiOkResponse({ description: 'Digest processing totals' })
  sendDigest(): Promise<DigestResult> {
    return this.downstream.request(
      'notify',
      'POST',
      '/api/notifications/digest',
    );
  }
}
