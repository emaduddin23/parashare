import type { UserProfile } from '../types';

export async function syncToNotion(
  action: 'create_item' | 'create_user' | 'create_request' | 'create_need',
  payload: Record<string, unknown>
): Promise<void> {
  try {
    await fetch('/api/notion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
  } catch {
    // Non-blocking: local state & localStorage remain the instant source of truth
  }
}

export async function findNotionUserByPhone(phone: string): Promise<UserProfile | null> {
  try {
    const res = await fetch('/api/notion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'find_user_by_phone', payload: { phone } }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { found?: boolean; user?: UserProfile };
    return data.found && data.user ? data.user : null;
  } catch {
    return null;
  }
}
