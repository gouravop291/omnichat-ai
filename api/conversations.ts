import type { VercelRequest, VercelResponse } from '@vercel/node';
import { kv } from '@vercel/kv';

const CONVERSATIONS_KEY = 'omnichat:conversations';

interface Conversation {
  id: string;
  title: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant' | 'tool';
    content: string;
    name?: string;
    tool_calls?: any[];
    tool_call_id?: string;
  }>;
  model: string;
  createdAt: string;
  updatedAt: string;
}

async function getConversations(): Promise<Conversation[]> {
  const data = await kv.get(CONVERSATIONS_KEY);
  return (data as Conversation[]) || [];
}

async function saveConversations(conversations: Conversation[]): Promise<void> {
  await kv.set(CONVERSATIONS_KEY, conversations);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { method, query, body } = req;
  const id = query.id as string;

  try {
    switch (method) {
      case 'GET': {
        if (id) {
          // Get single conversation
          const conversations = await getConversations();
          const conversation = conversations.find((c) => c.id === id);
          if (!conversation) {
            return res.status(404).json({ error: { message: 'Conversation not found' } });
          }
          return res.status(200).json(conversation);
        } else {
          // List all conversations
          const conversations = await getConversations();
          // Sort by updatedAt descending
          conversations.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
          return res.status(200).json(conversations);
        }
      }

      case 'POST': {
        // Create new conversation
        const { title, messages, model } = body as Partial<Conversation>;
        if (!messages || !Array.isArray(messages)) {
          return res.status(400).json({ error: { message: 'Messages array is required' } });
        }

        const now = new Date().toISOString();
        const conversation: Conversation = {
          id: crypto.randomUUID(),
          title: title || messages.find((m) => m.role === 'user')?.content?.slice(0, 50) || 'New Chat',
          messages,
          model: model || 'auto',
          createdAt: now,
          updatedAt: now,
        };

        const conversations = await getConversations();
        conversations.unshift(conversation);
        await saveConversations(conversations);

        return res.status(201).json(conversation);
      }

      case 'PUT': {
        if (!id) {
          return res.status(400).json({ error: { message: 'Conversation ID required' } });
        }

        const updates = body as Partial<Conversation>;
        const conversations = await getConversations();
        const index = conversations.findIndex((c) => c.id === id);

        if (index === -1) {
          return res.status(404).json({ error: { message: 'Conversation not found' } });
        }

        conversations[index] = {
          ...conversations[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        };

        await saveConversations(conversations);
        return res.status(200).json(conversations[index]);
      }

      case 'DELETE': {
        if (!id) {
          return res.status(400).json({ error: { message: 'Conversation ID required' } });
        }

        const conversations = await getConversations();
        const filtered = conversations.filter((c) => c.id !== id);

        if (filtered.length === conversations.length) {
          return res.status(404).json({ error: { message: 'Conversation not found' } });
        }

        await saveConversations(filtered);
        return res.status(204).end();
      }

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ error: { message: 'Method not allowed' } });
    }
  } catch (err) {
    console.error('Conversations API error:', err);
    return res.status(500).json({ error: { message: 'Internal server error' } });
  }
}
