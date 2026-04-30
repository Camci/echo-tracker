import { StorageService } from '../../services/storage/StorageService';

export class DemoStorageService implements StorageService {
  async uploadPostThumbnail(fileUri: string) {
    return fileUri;
  }

  async deletePostThumbnail() {
    return undefined;
  }
}
