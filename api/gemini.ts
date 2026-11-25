import { sanitizeInput, validatePayloadSize, isValidGeminiRequest } from './_lib/sanitize';
import { checkRateLimit, getClientIp } from './_lib/rateLimiter';
import { responseCache } from './_lib/lruCache';
import { generateDeterministicFallback } from './_lib/fallback';
import { GeminiRequest, GeminiResponse } from '../src/lib/types';

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  json(data: unknown): void;
  setHeader(name: string, value: string): ApiResponse;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).json({ ok: true });
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const clientIp = getClientIp(req.headers);
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'Rate limit exceeded. Maximum 30 requests per minute.' });
    return;
  }

  if (!validatePayloadSize(req.body, 15360)) {
    res.status(413).json({ error: 'Payload Too Large. Limit is 15 KB.' });
    return;
  }

  const rawBody = typeof req.body === 'string' ? safeParseJson(req.body) : req.body;
  if (!isValidGeminiRequest(rawBody)) {
    res.status(400).json({ error: 'Invalid Request Body Schema.' });
    return;
  }

  const sanitizedPrompt = sanitizeInput(rawBody.prompt);
  const cacheKey = responseCache.computeKey(
    `${rawBody.persona}:${rawBody.corridor}:${rawBody.currentAQI}:${sanitizedPrompt}`
  );

  const cached = responseCache.get(cacheKey);
  if (cached) {
    res.status(200).json(JSON.parse(cached));
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const fallback = generateDeterministicFallback(rawBody.persona, rawBody.corridor, rawBody.currentAQI);
    responseCache.set(cacheKey, JSON.stringify(fallback));
    res.status(200).json(fallback);
    return;
  }

  try {
    const response = await fetchGeminiSchedule(apiKey, rawBody, sanitizedPrompt);
    responseCache.set(cacheKey, JSON.stringify(response));
    res.status(200).json(response);
  } catch {
    // CWE-209: Suppress internal stack traces, return deterministic fallback
    const fallback = generateDeterministicFallback(rawBody.persona, rawBody.corridor, rawBody.currentAQI);
    res.status(200).json(fallback);
  }
}

async function fetchGeminiSchedule(
  apiKey: string,
  req: GeminiRequest,
  prompt: string
): Promise<GeminiResponse> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const systemInstruction =
    'You are PranaPulse AI, an Urban Air Quality Assistant. Output valid JSON matching schema: ' +
    '{"summary": string, "schedule": [{"hour": number, "safe": boolean, "aqi": number, "activity": string, "warning": string}]}';

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemInstruction}\nUser Prompt: ${prompt}\nPersona: ${req.persona}\nCorridor: ${req.corridor}\nAQI: ${req.currentAQI}` }],
        },
      ],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });

  if (!res.ok) throw new Error('API request failed');
  const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response');

  const parsed = JSON.parse(text) as GeminiResponse;
  parsed.isFallback = false;
  return parsed;
}

function safeParseJson(str: string): unknown {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}
