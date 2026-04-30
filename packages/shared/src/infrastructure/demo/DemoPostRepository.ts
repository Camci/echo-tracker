import { TikTokPost } from '../../domain/types';
import { PostInput, PostRepository } from '../../repositories/posts/PostRepository';

import { demoPosts, demoUserId } from './demoData';

export class DemoPostRepository implements PostRepository {
  private posts = [...demoPosts];

  async listPosts() {
    return [...this.posts].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async getPost(id: string) {
    return this.posts.find((post) => post.id === id) ?? null;
  }

  async createPost(input: PostInput): Promise<TikTokPost> {
    const now = new Date().toISOString();
    const post: TikTokPost = {
      id: `post-${Date.now()}`,
      userId: demoUserId,
      title: input.title,
      caption: input.caption,
      tiktokUrl: input.tiktokUrl,
      thumbnailUrl: input.thumbnailUrl,
      status: input.status,
      scheduledAt: input.scheduledAt,
      postedAt: input.postedAt,
      campaignId: input.campaignId,
      folderId: input.folderId,
      createdAt: now,
      updatedAt: now,
      tags: (input.tags ?? []).map((tag, index) => ({ id: `tag-${Date.now()}-${index}`, userId: demoUserId, name: tag })),
    };

    this.posts = [post, ...this.posts];
    return post;
  }

  async updatePost(id: string, input: Partial<PostInput>) {
    const existing = this.posts.find((post) => post.id === id);

    if (!existing) {
      throw new Error('Post not found');
    }

    const updated: TikTokPost = {
      ...existing,
      ...input,
      tags: input.tags ? input.tags.map((tag, index) => ({ id: `tag-${id}-${index}`, userId: existing.userId, name: tag })) : existing.tags,
      updatedAt: new Date().toISOString(),
    };

    this.posts = this.posts.map((post) => (post.id === id ? updated : post));
    return updated;
  }

  async deletePost(id: string) {
    this.posts = this.posts.filter((post) => post.id !== id);
  }
}
