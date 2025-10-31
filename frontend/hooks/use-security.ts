'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { securityService } from '@/services/security.service';



export const useGetDevices = (params?: {
  isVerified?: boolean;
  platform?: string;
  dateFrom?: string;
  dateTo?: string;
}) => {
  return useQuery({
    queryKey: ['devices', params],
    queryFn: () => securityService.getDevices(params),
  });
};

export const useGetActiveSessions = (params?: {
  isActive?: boolean;
  dateFrom?: string;
  dateTo?: string;
}) => {
  return useQuery({
    queryKey: ['active-sessions', params],
    queryFn: () => securityService.getActiveSessions(params),
  });
};



export const useRevokeSession = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (sessionId: string) => securityService.revokeSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-sessions'] });
    },
  });
};

export const useRevokeAllSessions = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => securityService.revokeAllSessions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-sessions'] });
    },
  });
};

export const useVerifyDevice = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (deviceId: string) => securityService.verifyDevice(deviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
  });
};

