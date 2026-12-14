import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { DigestResult } from './notification.types';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('digest')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send queued publication digests by email' })
  @ApiOkResponse({ description: 'Digest processing totals' })
  sendDigest(): Promise<DigestResult> {
    return this.notificationsService.sendDigest();
  }
}
