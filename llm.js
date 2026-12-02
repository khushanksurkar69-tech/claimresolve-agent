// Vercel serverless function: forwards the agent's requests to the AI provider.
// API keys stay on the server as Vercel environment variables:
//   OPENROUTER_API_KEY (+ optional OPENROUTER_MODEL)  -> OpenRouter, e.g. free NVIDIA / Gemma models
//   GEMINI_API_KEY     (+ optional GEMINI_MODEL)      -> Google Gemini
// If both are set, OpenRouter is used.
const MAX_BYTES = 500000;
const MODEL_RE = /^[\w.\-\/:]{3,100}$/;

function config() {
  if (process.env.OPENROUTER_API_KEY) return { provider: 'openrouter', key: process.env.OPENROUTER_API_KEY, model: process.env.OPENROUTER_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b:free' };
  if (process.env.GEMINI_API_KEY) return { provider: 'gemini', key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || 'gemini-3.8-flash' };
  return null;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).json({ error: 'Bad JSON' }); } }
  body = body || {};
  const cfg = config();
  if (body.ping) return cfg ? res.status(200).json({ ok: true, provider: cfg.provider, model: cfg.model }) : res.status(503).json({ ok: false, error: 'no_key' });
  if (!cfg) return res.status(503).json({ error: 'no_key' });
  if (JSON.stringify(body).length > MAX_BYTES) return res.status(413).json({ error: 'Request too large' });
  const model = typeof body.model === 'string' && MODEL_RE.test(body.model) ? body.model : cfg.model;

  try {
    let r;
    if (cfg.provider === 'openrouter') {
      if (!Array.isArray(body.messages)) return res.status(400).json({ error: 'This server uses OpenRouter; reload the page.' });
      r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + cfg.key, 'HTTP-Referer': 'https://claimresolve-groupzero.vercel.app', 'X-Title': 'ClaimResolve' },
        body: JSON.stringify({ model, messages: body.messages, tools: body.tools, tool_choice: body.tool_choice || 'auto' }),
      });
    } else {
      if (!Array.isArray(body.contents)) return res.status(400).json({ error: 'This server uses Gemini; reload the page.' });
      const payload = {};
      for (const k of ['contents', 'systemInstruction', 'tools', 'toolConfig', 'generationConfig']) if (body[k] !== undefined) payload[k] = body[k];
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.key }, body: JSON.stringify(payload),
      });
    }
    const data = await r.json().catch(() => ({ error: { message: 'Invalid response from the AI provider' } }));
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the AI provider: ' + e.message });
  }
};
