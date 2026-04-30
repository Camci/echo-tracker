export interface StorageService {
  uploadPostThumbnail(fileUri: string, postId: string): Promise<string>;
  deletePostThumbnail(publicUrl: string): Promise<void>;
}
