import type { VercelRequest, VercelResponse } from '@vercel/node';

const FREE_LLM_BASE_URL = process.env.FREE_LLM_BASE_URL || 'https://api.freellmapi.ai/v1';
const FREE_LLM_API_KEY = process.env.FREE_LLM_API_KEY;

// Simple in-memory cache for 60 seconds
let modelsCache: { data: any; timestamp: number } | null = null;
const CACHE_TTL = 60 * 1000;

// Fallback auto-routing models (always available)
const AUTO_ROUTING_MODELS = [
  { id: 'auto', object: 'model', created: Date.now(), owned_by: 'omniroute' },
  { id: 'auto:smart', object: 'model', created: Date.now(), owned_by: 'omniroute' },
  { id: 'auto:fast', object: 'model', created: Date.now(), owned_by: 'omniroute' },
  { id: 'auto:cheap', object: 'model', created: Date.now(), owned_by: 'omniroute' },
  { id: 'auto:reliable', object: 'model', created: Date.now(), owned_by: 'omniroute' },
];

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
      // Fallback to auto-routing models if upstream fails
      return res.status(200).json({
        object: 'list',
        data: AUTO_ROUTING_MODELS,
      });
    }

    const data = await response.json();

    // If upstream returns empty models, use fallback
    if (!data.data || data.data.length === 0) {
      return res.status(200).json({
        object: 'list',
        data: AUTO_ROUTING_MODELS,
      });
    }

    // Cache the response
    modelsCache = { data, timestamp: now };

    // Add cache headers
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    return res.status(200).json(data);
  } catch (err) {
    console.error('Models API error:', err);
    // Fallback to auto-routing models on any error
    return res.status(200).json({
      object: 'list',
      data: AUTO_ROUTING_MODELS,
    });
  }
}
