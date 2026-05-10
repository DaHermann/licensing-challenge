import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: Redis;

  async onModuleInit() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    this.client = new Redis(redisUrl);
    this.client.on('connect', () => console.log('Connected to Redis'));
    this.client.on('error', (err) => console.error('Redis error:', err.message));
  }

  async onModuleDestroy() {
    await this.client.quit();
    console.log('Disconnected from Redis');
  }

  getClient(): Redis {
    return this.client;
  }

  /**
   * Check if tenant can execute a job (sliding window 24h)
   * Uses Redis Sorted Set for atomic operation
   */
  async canExecute(tenantId: string, maxExecutions: number): Promise<boolean> {
    const key = `executions:${tenantId}`;
    const now = Date.now();
    const windowStart = now - (24 * 60 * 60 * 1000);

    const pipeline = this.client.pipeline();
    pipeline.zremrangebyscore(key, 0, windowStart);
    pipeline.zcard(key);

    const results = await pipeline.exec();
    if (!results) {
      throw new Error('Redis pipeline failed');
    }
    const currentCount = results[1][1] as number;

    console.log(`[Quota] ${tenantId}: ${currentCount}/${maxExecutions}`);

    if (currentCount >= maxExecutions) {
      return false;
    }

    const executionId = `${now}-${Math.random().toString(36).substring(2, 9)}`;
    await this.client.zadd(key, now, executionId);
    await this.client.expire(key, 86400);

    return true;
  }

  async getExecutionCount(tenantId: string): Promise<number> {
    const key = `executions:${tenantId}`;
    const now = Date.now();
    const windowStart = now - (24 * 60 * 60 * 1000);

    const pipeline = this.client.pipeline();
    pipeline.zremrangebyscore(key, 0, windowStart);
    pipeline.zcard(key);

    const results = await pipeline.exec();
    if (!results) {
      return 0;
    }
    return results[1][1] as number;
  }

  async clearTenantData(tenantId: string): Promise<void> {
    await this.client.del(`executions:${tenantId}`);
  }
}
