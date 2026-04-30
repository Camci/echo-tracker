import { Campaign, CampaignSummary, ContentFolder } from '../../domain/types';

export type CampaignInput = {
  name: string;
  goal?: string;
  color: string;
  folderId?: string;
  startsAt?: string;
  endsAt?: string;
};

export type FolderInput = {
  name: string;
  color: string;
};

export interface CampaignRepository {
  listCampaigns(): Promise<CampaignSummary[]>;
  createCampaign(input: CampaignInput): Promise<Campaign>;
  listFolders(): Promise<ContentFolder[]>;
  createFolder(input: FolderInput): Promise<ContentFolder>;
}
