import { Controller, Get } from '@nestjs/common';
import type { HealthStatus } from '@nclms/contracts';
import { HealthService } from './health.service';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get('live')
  getLiveness(): HealthStatus {
    return this.healthService.getLiveness();
  }

  @Get('ready')
  getReadiness(): Promise<HealthStatus> {
    return this.healthService.getReadiness();
  }
}
