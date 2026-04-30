import { TikTokConnection } from '@/domain/types';

export type TikTokConnectResult = {
  connection: TikTokConnection;
  importedPosts?: number;
  importedMetrics?: number;
};

export type TikTokSyncResult = {
  connection: TikTokConnection;
  importedPosts: number;
  importedMetrics: number;
};

export interface TikTokService {
  getConnection(): Promise<TikTokConnection | null>;
  connect(): Promise<TikTokConnectResult>;
  sync(): Promise<TikTokSyncResult>;
  disconnect(): Promise<void>;
}
