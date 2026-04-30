import { PostInput, PostRepository } from '../../repositories/posts/PostRepository';

import { supabase } from './client';
import { mapPost } from './mappers';

export class SupabasePostRepository implements PostRepository {
  async listPosts() {
    const { data, error } = await supabase.from('posts').select('*').order('updated_at', { ascending: false });
    if (error) {
      throw error;
    }
    return (data ?? []).map(mapPost);
  }

  async getPost(id: string) {
    const { data, error } = await supabase.from('posts').select('*').eq('id', id).maybeSingle();
    if (error) {
      throw error;
    }
    return data ? mapPost(data) : null;
  }

  async createPost(input: PostInput) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      throw new Error('Not signed in');
    }

    const { data, error } = await supabase
      .from('posts')
      .insert(toPostRow(input, userData.user.id))
      .select('*')
      .single();

    if (error) {
      throw error;
    }
    return mapPost(data);
  }

  async updatePost(id: string, input: Partial<PostInput>) {
    const { data, error } = await supabase.from('posts').update(toPostRow(input)).eq('id', id).select('*').single();
    if (error) {
      throw error;
    }
    return mapPost(data);
  }

  async deletePost(id: string) {
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) {
      throw error;
    }
  }
}

function toPostRow(input: Partial<PostInput>, userId?: string) {
  return {
    ...(userId ? { user_id: userId } : {}),
    title: input.title,
    caption: input.caption,
    tiktok_url: input.tiktokUrl,
    thumbnail_url: input.thumbnailUrl,
    status: input.status,
    scheduled_at: input.scheduledAt,
    posted_at: input.postedAt,
    campaign_id: input.campaignId,
    folder_id: input.folderId,
  };
}
