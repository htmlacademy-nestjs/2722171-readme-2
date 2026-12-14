import { HttpService } from '@nestjs/axios';
import {
  HttpException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AxiosRequestConfig, Method } from 'axios';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

export type DownstreamName = 'users' | 'blog' | 'files' | 'notify';

@Injectable()
export class DownstreamService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async request<T>(
    service: DownstreamName,
    method: Method,
    path: string,
    data?: unknown,
    params?: Record<string, unknown>,
    headers?: Record<string, string>,
  ): Promise<T> {
    const config: AxiosRequestConfig = {
      baseURL: this.getBaseUrl(service),
      url: path,
      method,
      data,
      params,
      headers,
    };

    try {
      const response = await firstValueFrom(
        this.httpService.request<T>(config),
      );
      return response.data;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      if (isAxiosError(error) && error.response) {
        throw new HttpException(
          error.response.data ?? 'Downstream request failed',
          error.response.status,
        );
      }
      throw new ServiceUnavailableException(
        `${service} service is unavailable`,
      );
    }
  }

  private getBaseUrl(service: DownstreamName): string {
    const variableByService: Record<DownstreamName, string> = {
      users: 'USERS_SERVICE_URL',
      blog: 'BLOG_SERVICE_URL',
      files: 'FILES_SERVICE_URL',
      notify: 'NOTIFY_SERVICE_URL',
    };
    return this.configService.getOrThrow<string>(variableByService[service]);
  }
}
