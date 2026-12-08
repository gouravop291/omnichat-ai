import type { VercelRequest, VercelResponse } from '@vercel/node';

const FREE_LLM_BASE_URL = process.env.FREE_LLM_BASE_URL || 'https://api.freellmapi.ai/v1';
const FREE_LLM_API_KEY = process.env.FREE_LLM_API_KEY;

interface ChatCompletionRequest {
  model: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant' | 'tool';
    content: string;
    name?: string;
    tool_calls?: any[];
    tool_call_id?: string;
  }>;
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stream_options?: {
    include_usage?: boolean;
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method not allowed' } });
  }

  try {
    const body = req.body as ChatCompletionRequest;

    // Validate required fields
    if (!body.model || !body.messages || !Array.isArray(body.messages)) {
      return res.status(400).json({ error: { message: 'Missing required fields: model, messages' } });
    }

    const isStreaming = body.stream === true;

    // Prepare request to FreeLLMAPI
    const upstreamUrl = `${FREE_LLM_BASE_URL}/chat/completions`;
    const upstreamHeaders = {
      'Authorization': `Bearer ${FREE_LLM_API_KEY}`,
      'Content-Type': 'application/json',
    };

    const upstreamResponse = await fetch(upstreamUrl, {
      method: 'POST',
      headers: upstreamHeaders,
      body: JSON.stringify(body),
    });

    if (!upstreamResponse.ok) {
      const error = await upstreamResponse.json().catch(() => ({ error: { message: 'Upstream error' } }));
      return res.status(upstreamResponse.status).json(error);
    }

    // Handle streaming response
    if (isStreaming) {
      // Set SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');

      // Pass through routing headers if present
      const routedVia = upstreamResponse.headers.get('X-Routed-Via');
      const fallbackAttempts = upstreamResponse.headers.get('X-Fallback-Attempts');
      if (routedVia) res.setHeader('X-Routed-Via', routedVia);
      if (fallbackAttempts) res.setHeader('X-Fallback-Attempts', fallbackAttempts);

      const reader = upstreamResponse.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      if (reader) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6).trim();
                if (data === '[DONE]') {
                  res.write(`data: [DONE]\n\n`);
                  continue;
                }
                // Forward the chunk as-is
                res.write(`data: ${data}\n\n`);
              }
            }
          }
        } finally {
          reader.releaseLock();
        }
      }

      res.write(`data: [DONE]\n\n`);
      return res.end();
    }

    // Non-streaming response
    const data = await upstreamResponse.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error('Chat API error:', err);
    return res.status(500).json({ error: { message: 'Internal server error' } });
  }
}
