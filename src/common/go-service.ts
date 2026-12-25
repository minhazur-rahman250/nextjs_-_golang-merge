import { HttpModule } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';

/** Calls to the Go service. Both sides must know the same SERVICE_TOKEN. */
export const goServiceHttp = () =>
  HttpModule.registerAsync({
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      timeout: 5000, // ৫ সেকেন্ডের বেশি অপেক্ষা করবে না
      headers: { Authorization: `Bearer ${config.getOrThrow<string>('SERVICE_TOKEN')}` },
    }),
  });
