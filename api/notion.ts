// Vercel Serverless Function for syncing ParaShare actions to Notion Databases.
// Set NOTION_TOKEN in Vercel Environment Variables (or .env.local for `vercel dev`).

const NOTION_VERSION = '2022-06-28';

const DB_IDS = {
  items: process.env.NOTION_DB_ITEMS || '42fd93cb-a0a8-8180-ac63-d15fe4e43635',
  neighbors: process.env.NOTION_DB_NEIGHBORS || '42fd93cb-a0a8-81b4-888f-e328f0fde5a8',
  requests: process.env.NOTION_DB_REQUESTS || '42fd93cb-a0a8-8173-a122-d1af25fff8e5',
  needs: process.env.NOTION_DB_NEEDS || '42fd93cb-a0a8-8164-ace5-f390ae03c962',
};

interface NotionRequest {
  method?: string;
  body?: {
    action?:
      | 'create_item'
      | 'create_user'
      | 'create_request'
      | 'create_need'
      | 'find_user_by_phone';
    payload?: Record<string, unknown>;
  };
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('880')) return digits.slice(3);
  if (digits.startsWith('0')) return digits.slice(1);
  return digits;
}

interface NotionResponse {
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: NotionRequest, res: NotionResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.NOTION_TOKEN;
  if (!token) {
    return res.status(200).json({
      synced: false,
      reason: 'NOTION_TOKEN environment variable is not configured yet.',
    });
  }

  const { action, payload } = req.body || {};
  if (!action || !payload) {
    return res.status(400).json({ error: 'Missing action or payload' });
  }

  if (action === 'find_user_by_phone') {
    try {
      const targetNorm = normalizePhone(String(payload.phone || ''));
      if (targetNorm.length < 6) {
        return res.status(200).json({ found: false });
      }
      const queryRes = await fetch(
        `https://api.notion.com/v1/databases/${DB_IDS.neighbors}/query`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Notion-Version': NOTION_VERSION,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ page_size: 100 }),
        }
      );
      if (!queryRes.ok) {
        return res.status(200).json({ found: false });
      }
      const queryData = (await queryRes.json()) as {
        results?: Array<{
          id: string;
          properties: Record<string, Record<string, unknown>>;
        }>;
      };
      const match = (queryData.results || []).find((page) => {
        const p = page.properties?.Phone?.phone_number;
        return typeof p === 'string' && normalizePhone(p) === targetNorm;
      });
      if (!match) {
        return res.status(200).json({ found: false });
      }
      const props = match.properties;
      const titleArr = (props.Name?.title as Array<{ plain_text?: string }>) || [];
      const flatArr = (props.FlatAddress?.rich_text as Array<{ plain_text?: string }>) || [];
      const areaSel = props.Area?.select as { name?: string } | null;

      return res.status(200).json({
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
      });
    } catch {
      return res.status(200).json({ found: false });
    }
  }

  let databaseId = '';
  let properties: Record<string, unknown> = {};

  if (action === 'create_item') {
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
  } else if (action === 'create_user') {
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
  } else if (action === 'create_request') {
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
  } else if (action === 'create_need') {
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
    return res.status(400).json({ error: 'Unsupported action' });
  }

  try {
    const notionRes = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': NOTION_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        parent: { database_id: databaseId },
        properties,
      }),
    });

    if (!notionRes.ok) {
      const errText = await notionRes.text();
      return res.status(notionRes.status).json({ synced: false, error: errText });
    }

    const data = await notionRes.json();
    return res.status(200).json({ synced: true, id: data.id });
  } catch (err) {
    return res.status(500).json({ synced: false, error: String(err) });
  }
}
