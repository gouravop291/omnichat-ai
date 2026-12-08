import type { VercelRequest, VercelResponse } from '@vercel/node';

const FREE_LLM_BASE_URL = process.env.FREE_LLM_BASE_URL || 'https://api.freellmapi.ai/v1';
const FREE_LLM_API_KEY = process.env.FREE_LLM_API_KEY;

// Cache for 30 seconds
let usageCache: { data: any; timestamp: number } | null = null;
let freeTierCache: { data: any; timestamp: number } | null = null;
const CACHE_TTL = 30 * 1000;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { message: 'Method not allowed' } });
  }

  const endpoint = req.query.endpoint || 'usage';
  const now = Date.now();

  try {
    if (endpoint === 'usage') {
      // Check cache
      if (usageCache && now - usageCache.timestamp < CACHE_TTL) {
        res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
        return res.status(200).json(usageCache.data);
      }

      const response = await fetch(`${FREE_LLM_BASE_URL}/usage`, {
        headers: {
          'Authorization': `Bearer ${FREE_LLM_API_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: { message: 'Failed to fetch usage' } }));
        return res.status(response.status).json(error);
      }

      const data = await response.json();
      usageCache = { data, timestamp: now };
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      return res.status(200).json(data);
    } else if (endpoint === 'free-tier') {
      // Check cache
      if (freeTierCache && now - freeTierCache.timestamp < CACHE_TTL) {
        res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
        return res.status(200).json(freeTierCache.data);
      }

      const response = await fetch(`${FREE_LLM_BASE_URL}/free-tier`, {
        headers: {
          'Authorization': `Bearer ${FREE_LLM_API_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: { message: 'Failed to fetch free tier' } }));
        return res.status(response.status).json(error);
      }

      const data = await response.json();
      freeTierCache = { data, timestamp: now };
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      return res.status(200).json(data);
    } else {
      return res.status(400).json({ error: { message: 'Invalid endpoint. Use ?endpoint=usage or ?endpoint=free-tier' } });
    }
  } catch (err) {
    console.error('Usage API error:', err);
    return res.status(500).json({ error: { message: 'Internal server error' } });
  }
}
