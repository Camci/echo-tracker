import { CampaignInput, CampaignRepository, FolderInput } from '../../repositories/campaigns/CampaignRepository';

import { supabase } from './client';
import { mapCampaign, mapCampaignSummary, mapFolder } from './mappers';

export class SupabaseCampaignRepository implements CampaignRepository {
  async listCampaigns() {
    const { data, error } = await supabase
      .from('campaigns')
      .select('*, posts(id, status), post_metrics(views)')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return (data ?? []).map((row: any) =>
      mapCampaignSummary({
        ...row,
        post_count: row.posts?.length ?? 0,
        published_count: row.posts?.filter((post: any) => post.status === 'posted').length ?? 0,
        total_views: row.post_metrics?.reduce((sum: number, metric: any) => sum + metric.views, 0) ?? 0,
      }),
    );
  }

  async createCampaign(input: CampaignInput) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      throw new Error('Not signed in');
    }

    const { data, error } = await supabase
      .from('campaigns')
      .insert({
        user_id: userData.user.id,
        folder_id: input.folderId,
        name: input.name,
        goal: input.goal,
        color: input.color,
        starts_at: input.startsAt,
        ends_at: input.endsAt,
      })
      .select('*')
      .single();

    if (error) {
      throw error;
    }
    return mapCampaign(data);
  }

  async listFolders() {
    const { data, error } = await supabase.from('content_folders').select('*').order('created_at', { ascending: false });
    if (error) {
      throw error;
    }
    return (data ?? []).map(mapFolder);
  }

  async createFolder(input: FolderInput) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      throw new Error('Not signed in');
    }

    const { data, error } = await supabase
      .from('content_folders')
      .insert({ user_id: userData.user.id, name: input.name, color: input.color })
      .select('*')
      .single();

    if (error) {
      throw error;
    }
    return mapFolder(data);
  }
}
