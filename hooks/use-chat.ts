/**
 * Chat Hooks
 * React Query hooks for chatbot
 */

import { useMutation } from '@tanstack/react-query';

// Types
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  message: string;
  history?: ChatMessage[];
}

export interface ChatResponse {
  response: string;
}

// Query keys
export const chatKeys = {
  all: ['chat'] as const,
};

// Chat mutation
export function useChat() {
  return useMutation<ChatResponse, Error, ChatRequest>({
    mutationFn: async (data) => {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (!response.ok || !responseData.success) {
        throw new Error(responseData.error?.message || 'Gagal mendapatkan respons');
      }

      return responseData.data;
    },
  });
}
