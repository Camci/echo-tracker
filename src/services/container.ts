import { DemoAiService } from '@/infrastructure/demo/DemoAiService';
import { DemoAuthService } from '@/infrastructure/demo/DemoAuthService';
import { DemoCampaignRepository } from '@/infrastructure/demo/DemoCampaignRepository';
import { DemoMetricsRepository } from '@/infrastructure/demo/DemoMetricsRepository';
import { DemoPostRepository } from '@/infrastructure/demo/DemoPostRepository';
import { DemoReminderService } from '@/infrastructure/demo/DemoReminderService';
import { DemoStorageService } from '@/infrastructure/demo/DemoStorageService';
import { DemoTikTokService } from '@/infrastructure/demo/DemoTikTokService';
import { isSupabaseConfigured } from '@/infrastructure/supabase/client';
import { SupabaseAiService } from '@/infrastructure/supabase/SupabaseAiService';
import { SupabaseAuthService } from '@/infrastructure/supabase/SupabaseAuthService';
import { SupabaseCampaignRepository } from '@/infrastructure/supabase/SupabaseCampaignRepository';
import { SupabaseMetricsRepository } from '@/infrastructure/supabase/SupabaseMetricsRepository';
import { SupabasePostRepository } from '@/infrastructure/supabase/SupabasePostRepository';
import { SupabaseReminderService } from '@/infrastructure/supabase/SupabaseReminderService';
import { SupabaseStorageService } from '@/infrastructure/supabase/SupabaseStorageService';
import { SupabaseTikTokService } from '@/infrastructure/supabase/SupabaseTikTokService';

const useSupabase = isSupabaseConfigured;

export const services = {
  auth: useSupabase ? new SupabaseAuthService() : new DemoAuthService(),
  posts: useSupabase ? new SupabasePostRepository() : new DemoPostRepository(),
  campaigns: useSupabase ? new SupabaseCampaignRepository() : new DemoCampaignRepository(),
  metrics: useSupabase ? new SupabaseMetricsRepository() : new DemoMetricsRepository(),
  reminders: useSupabase ? new SupabaseReminderService() : new DemoReminderService(),
  storage: useSupabase ? new SupabaseStorageService() : new DemoStorageService(),
  ai: useSupabase ? new SupabaseAiService() : new DemoAiService(),
  tiktok: useSupabase ? new SupabaseTikTokService() : new DemoTikTokService(),
};

export const appMode = useSupabase ? 'supabase' : 'demo';
