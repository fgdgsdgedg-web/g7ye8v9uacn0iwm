import { createHash } from 'crypto';
import UAParser from 'ua-parser-js';

export type DeviceInfo = {
  digitalKey: string;
  ua: string;
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  deviceType: 'desktop' | 'mobile' | 'tablet' | 'unknown';
  deviceVendor: string;
  deviceModel: string;
  engine: string;
  cpu: string;
  language: string;
  ip: string;
  country?: string;
  city?: string;
  region?: string;
  firstSeen: number;
  lastSeen: number;
};

export function parseDevice(ua: string, ip: string, extra: Record<string, string> = {}): Omit<DeviceInfo, 'digitalKey' | 'firstSeen' | 'lastSeen'> {
  const parser = new UAParser(ua || '');
  const r = parser.getResult();

  let deviceType: DeviceInfo['deviceType'] = 'unknown';
  const t = (r.device.type || '').toLowerCase();
  if (t === 'mobile') deviceType = 'mobile';
  else if (t === 'tablet') deviceType = 'tablet';
  else if (!t || t === 'console' || t === 'smarttv' || t === 'wearable' || t === 'embedded') {
    // most desktops have no device.type
    deviceType = r.os.name ? 'desktop' : 'unknown';
  }

  return {
    ua: (ua || '').slice(0, 400),
    browser: r.browser.name || 'Unknown',
    browserVersion: r.browser.version || '',
    os: r.os.name || 'Unknown',
    osVersion: r.os.version || '',
    deviceType,
    deviceVendor: r.device.vendor || '',
    deviceModel: r.device.model || '',
    engine: r.engine.name || '',
    cpu: r.cpu.architecture || '',
    language: extra.lang || '',
    ip: ip || 'unknown',
    country: extra.country || '',
    city: extra.city || '',
    region: extra.region || ''
  };
}

/** Stable digital key from device signals (server-side only) */
export function makeDigitalKey(info: ReturnType<typeof parseDevice>, clientHints: string[] = []): string {
  const base = [
    info.ua,
    info.browser,
    info.os,
    info.deviceType,
    info.deviceModel,
    info.language,
    ...clientHints
  ].join('|');
  return createHash('sha256').update(base).digest('hex').slice(0, 24);
}

export function deviceIcon(type: DeviceInfo['deviceType']): string {
  switch (type) {
    case 'mobile': return 'smartphone';
    case 'tablet': return 'tablet';
    case 'desktop': return 'monitor';
    default: return 'help-circle';
  }
}
