import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { toPhone, title, message, type } = (req.body || {}) as {
    toPhone?: string;
    title?: string;
    message?: string;
    type?: string;
  };

  if (!toPhone || !message) {
    return res.status(400).json({ ok: false, error: 'toPhone and message are required' });
  }

  const gatewayUrl = process.env.SMS_GATEWAY_URL;
  const apiKey = process.env.SMS_API_KEY;

  if (!gatewayUrl || !apiKey) {
    return res.status(200).json({
      ok: true,
      mode: 'simulated',
      toPhone,
      title: title || 'ParaShare Alert',
      type: type || 'info',
      note: 'Set SMS_GATEWAY_URL and SMS_API_KEY to send live carrier SMS.',
    });
  }

  try {
    const smsRes = await fetch(gatewayUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        api_key: apiKey,
        to: toPhone,
        number: toPhone,
        message: `${title ? `${title}: ` : ''}${message}`,
      }),
    });

    const data = await smsRes.text();
    return res.status(smsRes.ok ? 200 : 502).json({
      ok: smsRes.ok,
      mode: 'live_sms',
      toPhone,
      gatewayStatus: smsRes.status,
      response: data,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err) });
  }
}
