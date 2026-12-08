import type { VercelRequest, VercelResponse } from '@vercel/node';

const FREE_LLM_BASE_URL = process.env.FREE_LLM_BASE_URL || 'https://api.freellmapi.ai/v1';
const FREE_LLM_API_KEY = process.env.FREE_LLM_API_KEY;

// Simple in-memory cache for 60 seconds
let modelsCache: { data: any; timestamp: number } | null = null;
const CACHE_TTL = 60 * 1000;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { message: 'Method not allowed' } });
  }

  // Check cache
  const now = Date.now();
  if (modelsCache && now - modelsCache.timestamp < CACHE_TTL) {
    return res.status(200).json(modelsCache.data);
  }

  try {
    const availableOnly = req.query.available === 'true';

    const url = new URL(`${FREE_LLM_BASE_URL}/models`);
    if (availableOnly) {
      url.searchParams.set('available', 'true');
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${FREE_LLM_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: { message: 'Failed to fetch models' } }));
      return res.status(response.status).json(error);
    }

    const data = await response.json();

    // Cache the response
    modelsCache = { data, timestamp: now };

    // Add cache headers
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    return res.status(200).json(data);
  } catch (err) {
    console.error('Models API error:', err);
    return res.status(500).json({ error: { message: 'Internal server error' } });
  }
}
