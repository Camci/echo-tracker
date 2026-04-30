import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { CampaignInput, FolderInput } from '@/repositories/campaigns/CampaignRepository';
import { MetricsInput } from '@/repositories/metrics/MetricsRepository';
import { PostInput } from '@/repositories/posts/PostRepository';
import { AiTaskInput } from '@/services/ai/AiService';
import { AuthCredentials, ProfileInput } from '@/services/auth/AuthService';
import { services } from '@/services/container';
import { useSessionStore } from '@/state/sessionStore';

export const queryKeys = {
  profile: ['profile'],
  posts: ['posts'],
  campaigns: ['campaigns'],
  folders: ['folders'],
  metrics: ['metrics'],
  dashboard: ['dashboard'],
  reminders: ['reminders'],
  aiTasks: ['aiTasks'],
  tiktokConnection: ['tiktokConnection'],
};

export function useBootstrapProfile() {
  const setProfile = useSessionStore((state) => state.setProfile);

  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: async () => {
      const profile = await services.auth.getCurrentProfile();
      setProfile(profile);
      return profile;
    },
  });
}

export function useAuthActions() {
  const queryClient = useQueryClient();
  const setProfile = useSessionStore((state) => state.setProfile);

  const onProfile = async (profilePromise: Promise<any>) => {
    const profile = await profilePromise;
    setProfile(profile);
    queryClient.setQueryData(queryKeys.profile, profile);
    return profile;
  };

  return {
    signIn: useMutation({
      mutationFn: (input: AuthCredentials) => onProfile(services.auth.signIn(input)),
    }),
    signUp: useMutation({
      mutationFn: (input: AuthCredentials & ProfileInput) => onProfile(services.auth.signUp(input)),
    }),
    updateProfile: useMutation({
      mutationFn: (input: ProfileInput) => onProfile(services.auth.updateProfile(input)),
    }),
    signOut: useMutation({
      mutationFn: async () => {
        await services.auth.signOut();
        setProfile(null);
        queryClient.clear();
      },
    }),
  };
}

export function useTikTokConnection() {
  return useQuery({ queryKey: queryKeys.tiktokConnection, queryFn: () => services.tiktok.getConnection() });
}

export function useTikTokActions() {
  const queryClient = useQueryClient();

  const refreshTrackerData = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.tiktokConnection });
    queryClient.invalidateQueries({ queryKey: queryKeys.posts });
    queryClient.invalidateQueries({ queryKey: queryKeys.metrics });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
  };

  return {
    connect: useMutation({
      mutationFn: () => services.tiktok.connect(),
      onSuccess: refreshTrackerData,
    }),
    sync: useMutation({
      mutationFn: () => services.tiktok.sync(),
      onSuccess: refreshTrackerData,
    }),
    disconnect: useMutation({
      mutationFn: () => services.tiktok.disconnect(),
      onSuccess: refreshTrackerData,
    }),
  };
}

export function usePosts() {
  return useQuery({ queryKey: queryKeys.posts, queryFn: () => services.posts.listPosts() });
}

export function usePost(id: string) {
  return useQuery({ queryKey: ['post', id], queryFn: () => services.posts.getPost(id) });
}

export function usePostActions() {
  const queryClient = useQueryClient();

  return {
    createPost: useMutation({
      mutationFn: (input: PostInput) => services.posts.createPost(input),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.posts }),
    }),
    updatePost: useMutation({
      mutationFn: ({ id, input }: { id: string; input: Partial<PostInput> }) => services.posts.updatePost(id, input),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.posts });
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      },
    }),
  };
}

export function useCampaigns() {
  return useQuery({ queryKey: queryKeys.campaigns, queryFn: () => services.campaigns.listCampaigns() });
}

export function useFolders() {
  return useQuery({ queryKey: queryKeys.folders, queryFn: () => services.campaigns.listFolders() });
}

export function useCampaignActions() {
  const queryClient = useQueryClient();

  return {
    createCampaign: useMutation({
      mutationFn: (input: CampaignInput) => services.campaigns.createCampaign(input),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.campaigns }),
    }),
    createFolder: useMutation({
      mutationFn: (input: FolderInput) => services.campaigns.createFolder(input),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.folders }),
    }),
  };
}

export function useMetrics() {
  return useQuery({ queryKey: queryKeys.metrics, queryFn: () => services.metrics.listLatestMetrics() });
}

export function useDashboardSummary() {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: () => services.metrics.getDashboardSummary() });
}

export function useMetricActions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: MetricsInput) => services.metrics.addMetrics(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.metrics });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useDueReminders() {
  return useQuery({ queryKey: queryKeys.reminders, queryFn: () => services.reminders.listDueReminders() });
}

export function useAiTasks() {
  return useQuery({ queryKey: queryKeys.aiTasks, queryFn: () => services.ai.listTasks() });
}

export function useAiActions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AiTaskInput) => services.ai.createTask(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.aiTasks }),
  });
}
