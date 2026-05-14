export const config = { runtime: 'edge' };

const ANTHROPIC_API = 'https://api.anthropic.com';

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors() });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return err('ANTHROPIC_API_KEY not set on server', 500);

  try {
    const body = req.method !== 'GET' ? await req.text() : undefined;
    const upstream = await fetch(`${ANTHROPIC_API}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
        'x-api-key': apiKey,
      },
      body,
    });

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json', ...cors() },
    });
  } catch (e) {
    return err(e.message, 500);
  }
}

const cors = () => ({
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
});

const err = (msg, status) =>
  new Response(JSON.stringify({ error: msg }), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors() },
  });
