import { PostStatus, TikTokPost } from '../../domain/types';

export type PostInput = {
  title: string;
  caption?: string;
  tiktokUrl?: string;
  thumbnailUrl?: string;
  status: PostStatus;
  scheduledAt?: string;
  postedAt?: string;
  campaignId?: string;
  folderId?: string;
  tags?: string[];
};

export interface PostRepository {
  listPosts(): Promise<TikTokPost[]>;
  getPost(id: string): Promise<TikTokPost | null>;
  createPost(input: PostInput): Promise<TikTokPost>;
  updatePost(id: string, input: Partial<PostInput>): Promise<TikTokPost>;
  deletePost(id: string): Promise<void>;
}
