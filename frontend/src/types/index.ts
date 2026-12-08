export interface Model {
  id: string;
  object: 'model';
  created: number;
  owned_by: string;
  execution_status?: 'ready' | 'needsKey' | 'exhausted';
}

export interface ModelsResponse {
  object: 'list';
  data: Model[];
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  tool_call_id?: string;
  tool_calls?: ToolCall[];
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stream_options?: {
    include_usage: boolean;
  };
}

export interface ChatCompletionChoice {
  index: number;
  message: ChatMessage;
  finish_reason: 'stop' | 'length' | 'tool_calls' | 'content_filter' | null;
}

export interface ChatCompletionChunk {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  choices: Array<{
    index: number;
    delta: Partial<ChatMessage>;
    finish_reason: string | null;
  }>;
  usage?: Usage;
}

export interface ChatCompletionResponse {
  id: string;
  object: 'chat.completion';
  created: number;
  model: string;
  choices: ChatCompletionChoice[];
  usage?: Usage;
  headers?: Record<string, string>;
}

export interface Usage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  model: string;
  createdAt: string;
  updatedAt: string;
}

export interface UsageResponse {
  object: 'usage';
  month: string;
  resetsAt: string;
  requests: number;
  tokens: number;
  byPlatform: Array<{
    platform: string;
    requests: number;
    tokens: number;
  }>;
  byKey: Array<{
    keyId: number;
    platform: string;
    label: string;
    enabled: boolean;
    requests: number;
    tokens: number;
    requestCap: number | null;
    tokenCap: number | null;
  }>;
}

export interface FreeTierResponse {
  generatedAt: string;
  summary: {
    poolCount: number;
    documentedMonthlyTokens: number;
    creditsBasedPools: number;
    unpublishedPools: number;
  };
  pools: Array<{
    poolKey: string;
    platform: string;
    memberModelIds: string[];
    modelCount: number;
    disabledModelCount: number;
    keyCount: number;
    documentedBudget: number;
    bestLabel: string;
    kind: 'documented' | 'credits' | 'unpublished';
    quota?: {
      limit: number;
      remaining: number;
      resetAt: string;
      metric: string;
      keyCount: number;
    };
  }>;
}

export interface ApiError {
  error: {
    message: string;
    type: string;
    code?: string;
  };
}

export type Theme = 'light' | 'dark' | 'system';