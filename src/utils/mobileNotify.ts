export type PushPermissionState = NotificationPermission | 'unsupported';

export function getPushPermission(): PushPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestMobilePushPermission(): Promise<PushPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export interface MobileAlertResult {
  pushSent: boolean;
  smsMode: 'live_sms' | 'simulated' | 'skipped' | 'error';
}

/**
 * Triggers both a device/browser Web Push notification (when permitted)
 * and a non-blocking SMS alert via /api/notify (when enabled).
 */
export async function sendMobileAlert(params: {
  toPhone?: string;
  title: string;
  body: string;
  type?: string;
  smsEnabled?: boolean;
}): Promise<MobileAlertResult> {
  let pushSent = false;
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(params.title, {
        body: params.body,
        tag: `parashare-${params.type || 'alert'}`,
      });
      pushSent = true;
    } catch {
      pushSent = false;
    }
  }

  if (!params.smsEnabled || !params.toPhone?.trim()) {
    return { pushSent, smsMode: 'skipped' };
  }

  try {
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        toPhone: params.toPhone,
        title: params.title,
        message: params.body,
        type: params.type || 'alert',
      }),
    });
    if (!res.ok) return { pushSent, smsMode: 'error' };
    const data = (await res.json()) as { mode?: string };
    return {
      pushSent,
      smsMode: data.mode === 'live_sms' ? 'live_sms' : 'simulated',
    };
  } catch {
    return { pushSent, smsMode: 'error' };
  }
}
