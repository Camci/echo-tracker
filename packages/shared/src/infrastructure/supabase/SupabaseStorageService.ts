import { StorageService } from '../../services/storage/StorageService';

import { supabase } from './client';

export class SupabaseStorageService implements StorageService {
  async uploadPostThumbnail(fileUri: string, postId: string) {
    const response = await fetch(fileUri);
    const blob = await response.blob();
    const path = `${postId}/${Date.now()}.jpg`;
    const { error } = await supabase.storage.from('post-thumbnails').upload(path, blob, {
      contentType: 'image/jpeg',
      upsert: true,
    });

    if (error) {
      throw error;
    }

    const { data } = supabase.storage.from('post-thumbnails').getPublicUrl(path);
    return data.publicUrl;
  }

  async deletePostThumbnail(publicUrl: string) {
    const path = publicUrl.split('/post-thumbnails/')[1];
    if (!path) {
      return;
    }

    const { error } = await supabase.storage.from('post-thumbnails').remove([path]);
    if (error) {
      throw error;
    }
  }
}
