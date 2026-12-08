import type {
  ModelsResponse,
  ChatCompletionRequest,
  ChatCompletionResponse,
  ChatCompletionChunk,
  Conversation,
  UsageResponse,
  FreeTierResponse,
} from '@/types';

const API_BASE = '/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Unknown error' } }));
    throw new ApiError(response.status, error.error?.message || `HTTP ${response.status}`);
  }
  return response.json();
}

export const api = {
  // Models
  async getModels(availableOnly = true): Promise<ModelsResponse> {
    const url = new URL(`${API_BASE}/models`);
    if (availableOnly) url.searchParams.set('available', 'true');
    const response = await fetch(url.toString());
    return handleResponse<ModelsResponse>(response);
  },

  // Chat Completions
  async sendMessage(
    request: ChatCompletionRequest,
    onChunk?: (chunk: ChatCompletionChunk) => void,
    signal?: AbortSignal
  ): Promise<ChatCompletionResponse> {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal,
    });

    if (request.stream && onChunk) {
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim();
              if (data === '[DONE]') continue;
              try {
                const chunk = JSON.parse(data);
                onChunk(chunk);
              } catch {
                // Ignore parse errors
              }
            }
          }
        }
      }

      // Return a mock response for streaming - actual content is delivered via onChunk
      return {
        id: 'stream',
        object: 'chat.completion',
        created: Date.now(),
        model: request.model,
        choices: [],
      };
    }

    return handleResponse<ChatCompletionResponse>(response);
  },

  // Usage
  async getUsage(): Promise<UsageResponse> {
    const response = await fetch(`${API_BASE}/usage`);
    return handleResponse<UsageResponse>(response);
  },

  async getFreeTier(): Promise<FreeTierResponse> {
    const response = await fetch(`${API_BASE}/free-tier`);
    return handleResponse<FreeTierResponse>(response);
  },

  // Conversations
  async getConversations(): Promise<Conversation[]> {
    const response = await fetch(`${API_BASE}/conversations`);
    return handleResponse<Conversation[]>(response);
  },

  async getConversation(id: string): Promise<Conversation> {
    const response = await fetch(`${API_BASE}/conversations/${id}`);
    return handleResponse<Conversation>(response);
  },

  async createConversation(conversation: Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>): Promise<Conversation> {
    const response = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(conversation),
    });
    return handleResponse<Conversation>(response);
  },

  async updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation> {
    const response = await fetch(`${API_BASE}/conversations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse<Conversation>(response);
  },

  async deleteConversation(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/conversations/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: { message: 'Failed to delete' } }));
      throw new ApiError(response.status, error.error?.message || 'Failed to delete');
    }
  },
};

export { ApiError };