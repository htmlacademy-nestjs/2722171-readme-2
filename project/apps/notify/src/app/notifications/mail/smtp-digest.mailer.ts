import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import type {
  NotificationPublication,
  NotificationSubscriber,
} from '../notification.types';
import { DigestMailer } from './digest-mailer';

@Injectable()
export class SmtpDigestMailer implements DigestMailer {
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(configService: ConfigService) {
    const user = configService.get<string>('SMTP_USER');
    const password = configService.get<string>('SMTP_PASSWORD');
    this.from = configService.getOrThrow<string>('SMTP_FROM');
    this.transporter = createTransport({
      host: configService.getOrThrow<string>('SMTP_HOST'),
      port: configService.getOrThrow<number>('SMTP_PORT'),
      secure: false,
      pool: true,
      maxConnections: 3,
      maxMessages: 100,
      auth: user && password ? { user, pass: password } : undefined,
    });
  }

  async sendDigest(
    subscriber: NotificationSubscriber,
    publications: NotificationPublication[],
  ): Promise<void> {
    const items = publications
      .map(
        (publication) =>
          `<li>${this.escapeHtml(publication.title ?? `Publication ${publication.postId}`)}</li>`,
      )
      .join('');
    await this.transporter.sendMail({
      from: this.from,
      to: subscriber.email,
      subject: `Readme: ${publications.length} new publication(s)`,
      text: publications
        .map(
          (publication) =>
            `- ${publication.title ?? `Publication ${publication.postId}`}`,
        )
        .join('\n'),
      html: `<p>Hello, ${this.escapeHtml(subscriber.name)}!</p><p>New publications:</p><ul>${items}</ul>`,
    });
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>'"]/g, (character) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;',
      };
      return entities[character];
    });
  }
}
