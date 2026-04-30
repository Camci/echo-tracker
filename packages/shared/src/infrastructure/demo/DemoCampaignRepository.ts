import { Campaign, ContentFolder } from '../../domain/types';
import { CampaignInput, CampaignRepository, FolderInput } from '../../repositories/campaigns/CampaignRepository';

import { buildDemoCampaignSummaries, demoCampaigns, demoFolders, demoUserId } from './demoData';

export class DemoCampaignRepository implements CampaignRepository {
  private campaigns = [...demoCampaigns];
  private folders = [...demoFolders];

  async listCampaigns() {
    return buildDemoCampaignSummaries().map((summary) => {
      const campaign = this.campaigns.find((item) => item.id === summary.id);
      return campaign ? { ...summary, ...campaign } : summary;
    });
  }

  async createCampaign(input: CampaignInput): Promise<Campaign> {
    const campaign: Campaign = {
      id: `campaign-${Date.now()}`,
      userId: demoUserId,
      name: input.name,
      goal: input.goal,
      color: input.color,
      folderId: input.folderId,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      createdAt: new Date().toISOString(),
    };

    this.campaigns = [campaign, ...this.campaigns];
    return campaign;
  }

  async listFolders() {
    return this.folders;
  }

  async createFolder(input: FolderInput): Promise<ContentFolder> {
    const folder: ContentFolder = {
      id: `folder-${Date.now()}`,
      userId: demoUserId,
      name: input.name,
      color: input.color,
      createdAt: new Date().toISOString(),
    };

    this.folders = [folder, ...this.folders];
    return folder;
  }
}
