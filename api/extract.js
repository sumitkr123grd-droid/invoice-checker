// Vercel serverless function: sends the invoice to Claude and returns structured JSON.
const PROMPT = `Extract this invoice into JSON. Return ONLY JSON, no prose, no code fences.
Schema:
{"vendor":string|null,"invoice_number":string|null,"invoice_date":"YYYY-MM-DD"|null,"due_date":"YYYY-MM-DD"|null,"currency":string|null,
"line_items":[{"description":string,"quantity":number|null,"unit_price":number|null,"amount":number|null}],
"subtotal":number|null,"tax":number|null,"total":number|null,
"confidence":{"vendor":0-1,"invoice_number":0-1,"invoice_date":0-1,"total":0-1},
"notes":string}
Rules: copy values exactly as printed; never guess or compute missing values, use null; numbers have no currency symbols or thousands separators; put anything odd (handwriting, blur, crossed-out text, multiple totals) in notes and lower the confidence.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not set on the server' });
  const { mediaType, data } = req.body || {};
  if (!mediaType || !data) return res.status(400).json({ error: 'Missing file' });
  const block = mediaType === 'application/pdf'
    ? { type: 'document', source: { type: 'base64', media_type: mediaType, data } }
    : { type: 'image', source: { type: 'base64', media_type: mediaType, data } };
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.MODEL || 'claude-sonnet-4-6',
        max_tokens: 2000,
        messages: [{ role: 'user', content: [block, { type: 'text', text: PROMPT }] }],
      }),
    });
    const out = await r.json();
    if (!r.ok) return res.status(502).json({ error: out.error?.message || 'AI request failed' });
    const text = out.content.map(c => c.text || '').join('').replace(/```json|```/g, '').trim();
    return res.status(200).json(JSON.parse(text));
  } catch (e) {
    return res.status(502).json({ error: 'Could not read the invoice: ' + e.message });
  }
}
