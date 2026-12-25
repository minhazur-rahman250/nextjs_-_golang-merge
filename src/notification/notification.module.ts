import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { goServiceHttp } from '../common/go-service.js';
import { NotificationService } from './notification.service.js';

@Module({
  imports: [
    goServiceHttp(),
    ConfigModule,
  ],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}