import { TikTokConnection } from '@/domain/types';
import { TikTokConnectResult, TikTokService, TikTokSyncResult } from '@/services/tiktok/TikTokService';

import { demoTikTokConnection } from './demoData';

export class DemoTikTokService implements TikTokService {
  private connection: TikTokConnection | null = demoTikTokConnection;

  async getConnection() {
    return this.connection;
  }

  async connect(): Promise<TikTokConnectResult> {
    this.connection = {
      ...demoTikTokConnection,
      lastSyncedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return { connection: this.connection, importedPosts: 1, importedMetrics: 1 };
  }

  async sync(): Promise<TikTokSyncResult> {
    const connection = {
      ...(this.connection ?? demoTikTokConnection),
      lastSyncedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.connection = connection;

    return { connection, importedPosts: 1, importedMetrics: 1 };
  }

  async disconnect() {
    this.connection = null;
  }
}
