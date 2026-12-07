import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function notionDevApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'notion-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/notion', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        const token = env.NOTION_TOKEN;
        if (!token) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ synced: false, reason: 'NOTION_TOKEN not set' }));
          return;
        }

        let rawBody = '';
        for await (const chunk of req) {
          rawBody += chunk;
        }

        try {
          const { action, payload } = JSON.parse(rawBody || '{}') as {
            action?: string;
            payload?: Record<string, unknown>;
          };

          const DB_IDS = {
            items: env.NOTION_DB_ITEMS || '42fd93cb-a0a8-8180-ac63-d15fe4e43635',
            neighbors: env.NOTION_DB_NEIGHBORS || '42fd93cb-a0a8-81b4-888f-e328f0fde5a8',
            requests: env.NOTION_DB_REQUESTS || '42fd93cb-a0a8-8173-a122-d1af25fff8e5',
            needs: env.NOTION_DB_NEEDS || '42fd93cb-a0a8-8164-ace5-f390ae03c962',
          };

          if (action === 'find_user_by_phone' && payload) {
            const norm = (s: string) => {
              const d = s.replace(/\D/g, '');
              if (d.startsWith('880')) return d.slice(3);
              if (d.startsWith('0')) return d.slice(1);
              return d;
            };
            const targetNorm = norm(String(payload.phone || ''));
            if (targetNorm.length < 6) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ found: false }));
              return;
            }
            const qRes = await fetch(
              `https://api.notion.com/v1/databases/${DB_IDS.neighbors}/query`,
              {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Notion-Version': '2022-06-28',
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ page_size: 100 }),
              }
            );
            const qData = (await qRes.json()) as {
              results?: Array<{ id: string; properties: Record<string, Record<string, unknown>> }>;
            };
            const match = (qData.results || []).find((page) => {
              const p = page.properties?.Phone?.phone_number;
              return typeof p === 'string' && norm(p) === targetNorm;
            });
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            if (!match) {
              res.end(JSON.stringify({ found: false }));
              return;
            }
            const props = match.properties;
            const titleArr = (props.Name?.title as Array<{ plain_text?: string }>) || [];
            const flatArr = (props.FlatAddress?.rich_text as Array<{ plain_text?: string }>) || [];
            const areaSel = props.Area?.select as { name?: string } | null;
            res.end(
              JSON.stringify({
                found: true,
                user: {
                  id: `notion-${match.id}`,
                  name: titleArr[0]?.plain_text || 'Neighbor',
                  nameBn: titleArr[0]?.plain_text || 'প্রতিবেশী',
                  phone: String(props.Phone?.phone_number || payload.phone || ''),
                  neighborhood: areaSel?.name || 'Dhanmondi 27',
                  flatAddress: flatArr[0]?.plain_text || 'Verified Address',
                  trustScore: Number(props.TrustScore?.number ?? 70),
                  tier: Number(props.Tier?.number ?? 1),
                  maxBorrowValueBdt: Number(props.MaxLimitBDT?.number ?? 1500),
                  nidVerified: Boolean(props.NidVerified?.checkbox ?? true),
                  isBlacklisted: Boolean(props.Blacklisted?.checkbox ?? false),
                  isAdmin: Boolean(props.IsAdmin?.checkbox ?? false),
                  vouchedByCount: 1,
                  onTimeReturns: 0,
                  totalBorrows: 0,
                  itemsShared: 0,
                  phoneVerified: true,
                  phoneChangeCount: 0,
                  avatarColor: 'bg-emerald-600',
                },
              })
            );
            return;
          }

          let databaseId = '';
          let properties: Record<string, unknown> = {};

          if (action === 'create_item' && payload) {
            databaseId = DB_IDS.items;
            properties = {
              ItemName: { title: [{ text: { content: String(payload.title || 'Untitled') } }] },
              Category: { select: { name: String(payload.category || 'Tools') } },
              Owner: { rich_text: [{ text: { content: String(payload.ownerName || 'Neighbor') } }] },
              Area: { select: { name: String(payload.neighborhood || 'Dhanmondi 27') } },
              ValueBDT: { number: Number(payload.replacementValueBdt || 0) },
              PricingMode: { select: { name: String(payload.pricingMode || 'free') } },
              DepositBDT: { number: Number(payload.depositBdt || 0) },
              MinTier: { number: Number(payload.minRequiredTier || 1) },
              Status: { select: { name: String(payload.status || 'available') } },
              Co2SavedKg: { number: Number(payload.co2SavedKg || 0) },
              TimesShared: { number: Number(payload.timesShared || 0) },
            };
          } else if (action === 'create_user' && payload) {
            databaseId = DB_IDS.neighbors;
            properties = {
              Name: { title: [{ text: { content: String(payload.name || 'Neighbor') } }] },
              Phone: { phone_number: String(payload.phone || '') },
              Area: { select: { name: String(payload.neighborhood || 'Dhanmondi 27') } },
              FlatAddress: { rich_text: [{ text: { content: String(payload.flatAddress || '') } }] },
              TrustScore: { number: Number(payload.trustScore || 70) },
              Tier: { number: Number(payload.tier || 1) },
              MaxLimitBDT: { number: Number(payload.maxBorrowValueBdt || 1500) },
              NidVerified: { checkbox: Boolean(payload.nidVerified) },
              Blacklisted: { checkbox: Boolean(payload.isBlacklisted) },
              IsAdmin: { checkbox: Boolean(payload.isAdmin) },
            };
          } else if (action === 'create_request' && payload) {
            databaseId = DB_IDS.requests;
            properties = {
              Item: { title: [{ text: { content: String(payload.itemTitle || 'Item') } }] },
              Borrower: { rich_text: [{ text: { content: String(payload.borrowerName || '') } }] },
              Lender: { rich_text: [{ text: { content: String(payload.lenderName || '') } }] },
              DurationHours: { number: Number(payload.durationHours || 4) },
              DepositHeldBDT: { number: Number(payload.depositHeldBdt || 0) },
              HandoverOTP: { rich_text: [{ text: { content: String(payload.handoverOtp || '') } }] },
              Status: { select: { name: String(payload.status || 'pending') } },
              DueAt: { rich_text: [{ text: { content: String(payload.dueAt || '') } }] },
            };
          } else if (action === 'create_need' && payload) {
            databaseId = DB_IDS.needs;
            properties = {
              Title: { title: [{ text: { content: String(payload.title || 'Need') } }] },
              Type: { select: { name: String(payload.type || 'Need Request') } },
              Author: { rich_text: [{ text: { content: String(payload.authorName || '') } }] },
              Area: { select: { name: String(payload.neighborhood || 'Dhanmondi 27') } },
              Urgency: { select: { name: String(payload.urgency || 'normal') } },
              Status: { select: { name: String(payload.status || 'open') } },
            };
          } else {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Invalid action or payload' }));
            return;
          }

          const notionRes = await fetch('https://api.notion.com/v1/pages', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Notion-Version': '2022-06-28',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              parent: { database_id: databaseId },
              properties,
            }),
          });

          const data = await notionRes.text();
          res.statusCode = notionRes.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(data);
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ synced: false, error: String(err) }));
        }
      });
    },
  };
}

function notifyDevApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'notify-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/notify', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        let rawBody = '';
        for await (const chunk of req) {
          rawBody += chunk;
        }
        try {
          const { toPhone, title, message, type } = JSON.parse(rawBody || '{}') as {
            toPhone?: string;
            title?: string;
            message?: string;
            type?: string;
          };
          res.setHeader('Content-Type', 'application/json');
          if (!toPhone || !message) {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: 'toPhone and message are required' }));
            return;
          }
          const gatewayUrl = env.SMS_GATEWAY_URL;
          const apiKey = env.SMS_API_KEY;
          if (!gatewayUrl || !apiKey) {
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                ok: true,
                mode: 'simulated',
                toPhone,
                title: title || 'ParaShare Alert',
                type: type || 'info',
              })
            );
            return;
          }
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
          res.statusCode = smsRes.ok ? 200 : 502;
          res.end(
            JSON.stringify({
              ok: smsRes.ok,
              mode: 'live_sms',
              toPhone,
              response: data,
            })
          );
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ ok: false, error: String(err) }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), notionDevApiPlugin(env), notifyDevApiPlugin(env)],
  };
});
