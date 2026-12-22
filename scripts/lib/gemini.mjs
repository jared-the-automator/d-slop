// Gemini generateContent over REST, for the weekly phrase review.
// The key comes from an AI Studio free-tier project, so the review costs nothing.
// One review is a few hundred tokens a week, far under the free-tier quota.
const BASE = 'https://generativelanguage.googleapis.com/v1beta';

/** Send one prompt and return the reply text. Retries 429 and 5xx with backoff. */
export async function geminiText(prompt, { model = 'gemini-3.1-flash-lite', key = process.env.GEMINI_API_KEY, retries = 3 } = {}) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(`${BASE}/models/${model}:generateContent`, {
        method: 'POST',
        signal: AbortSignal.timeout(60000),
        headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0 },
        }),
      });
    } catch (err) {
      // Timeouts and network errors retry like a 5xx; free-tier models can hang under load.
      if (attempt < retries) { await new Promise(r => setTimeout(r, 15000 * attempt)); continue; }
      throw new Error(`Gemini ${model}: ${err.message}`);
    }
    if (res.ok) {
      const c = (await res.json()).candidates?.[0];
      return { text: c?.content?.parts?.map(p => p.text ?? '').join('') ?? '', finish: c?.finishReason };
    }
    const body = await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      await new Promise(r => setTimeout(r, 15000 * attempt));
      continue;
    }
    throw new Error(`Gemini ${model}: HTTP ${res.status} ${body.slice(0, 200)}`);
  }
}
