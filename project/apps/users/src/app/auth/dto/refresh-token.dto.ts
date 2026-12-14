import { ApiProperty } from '@nestjs/swagger';
import { IsJWT } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh JWT returned by the login endpoint' })
  @IsJWT()
  refreshToken!: string;
}
