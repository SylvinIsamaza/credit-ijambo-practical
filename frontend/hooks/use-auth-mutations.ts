'use client';

import { useMutation } from '@tanstack/react-query';
import { protectedApi } from '@/lib/axios';
import { toast } from 'sonner';

interface ChangeEmailRequest {
  newEmail: string;
  password: string;
}

interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export function useChangeEmail() {
  return useMutation({
    mutationFn: async (data: ChangeEmailRequest) => {
      const response = await protectedApi.post('/auth/change-email', data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Email changed successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to change email');
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (data: ChangePasswordRequest) => {
      const response = await protectedApi.post('/auth/change-password', data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Password changed successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to change password');
    },
  });
}