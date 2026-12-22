import type { RegisteredDevice, UsageDataPoint } from '../types/user';

export const getSubscriptionPath = (pathname: string) =>
  pathname.replace(/\/+$/, '').replace(/\/(?:info|raw|apps|usage)$/, '');

export const normalizeConfigLinks = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  const allowed = /^(?:vless|vmess|trojan|ss|shadowsocks|wireguard|hysteria2?|hy2|tuic|https?):\/\//i;
  return [...new Set(value.filter((v): v is string => typeof v === 'string')
    .map(v => v.trim()).filter(v => allowed.test(v)))];
};

/** Combine all node series when present; the default API also supports a single total series. */
export const aggregateUsage = (stats: unknown): UsageDataPoint[] => {
  if (!stats || typeof stats !== 'object' || Array.isArray(stats)) return [];
  const buckets = new Map<number, number>();
  for (const series of Object.values(stats)) {
    if (!Array.isArray(series)) continue;
    for (const point of series) {
      if (!point || typeof point.period_start !== 'string') continue;
      const stamp = Date.parse(point.period_start);
      const bytes = point.total_traffic;
      if (!Number.isFinite(stamp) || typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) continue;
      buckets.set(stamp, (buckets.get(stamp) ?? 0) + bytes);
    }
  }
  return [...buckets.entries()].sort(([a], [b]) => a - b)
    .map(([stamp, total_traffic]) => ({ period_start: new Date(stamp).toISOString(), total_traffic }));
};

export interface UsageNodeShare {
  id: string;
  bytes: number;
  share: number;
}

export interface UsageSummary {
  totalBytes: number;
  averageBytes: number;
  activeBuckets: number;
  totalBuckets: number;
  peakPoint: UsageDataPoint | null;
  nodes: UsageNodeShare[];
}

/** Derive truthful totals, peak, averages, and per-series shares strictly from /usage stats. */
export const summarizeUsage = (stats: unknown, aggregated?: UsageDataPoint[]): UsageSummary => {
  const points = aggregated ?? aggregateUsage(stats);
  const totalBytes = points.reduce((sum, p) => sum + p.total_traffic, 0);
  const activePoints = points.filter(p => p.total_traffic > 0);
  const activeBuckets = activePoints.length;
  const totalBuckets = points.length;
  const averageBytes = activeBuckets > 0 ? totalBytes / activeBuckets : 0;
  let peakPoint: UsageDataPoint | null = null;
  for (const point of points) {
    if (!peakPoint || point.total_traffic > peakPoint.total_traffic) peakPoint = point;
  }
  if (peakPoint && peakPoint.total_traffic <= 0) peakPoint = null;

  const nodes: UsageNodeShare[] = [];
  if (stats && typeof stats === 'object' && !Array.isArray(stats)) {
    const rawTotals: Array<{ id: string; bytes: number }> = [];
    for (const [key, series] of Object.entries(stats)) {
      if (!Array.isArray(series)) continue;
      let bytes = 0;
      for (const point of series) {
        if (!point || typeof point.period_start !== 'string') continue;
        const stamp = Date.parse(point.period_start);
        const val = point.total_traffic;
        if (!Number.isFinite(stamp) || typeof val !== 'number' || !Number.isFinite(val) || val < 0) continue;
        bytes += val;
      }
      if (bytes > 0) rawTotals.push({ id: String(key), bytes });
    }
    const seriesSum = rawTotals.reduce((s, n) => s + n.bytes, 0);
    if (seriesSum > 0) {
      rawTotals.sort((a, b) => b.bytes - a.bytes);
      for (const item of rawTotals) {
        nodes.push({ id: item.id, bytes: item.bytes, share: (item.bytes / seriesSum) * 100 });
      }
    }
  }

  return { totalBytes, averageBytes, activeBuckets, totalBuckets, peakPoint, nodes };
};

/** Compute traffic consumed in prior billing cycles without fabricating negative values. */
export const computePreviousCycleTraffic = (used: number, lifetime: number): number => {
  if (!Number.isFinite(used) || !Number.isFinite(lifetime)) return 0;
  return Math.max(0, Math.max(0, lifetime) - Math.max(0, used));
};

const RAW_IP_RE = /^(?:(?:\d{1,3}\.){3}\d{1,3}|[0-9a-f:]{3,39})$/i;
const RAW_UA_RE = /^(?:Mozilla\/|Dalvik\/|CFNetwork\/|okhttp\/)/i;

/**
 * Extract privacy-minimized registered devices only when provided by an authoritative
 * subscription payload. Rejects raw IPs and HTTP User-Agent strings as device identity.
 */
export const extractRegisteredDevices = (payload: unknown): RegisteredDevice[] => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return [];
  const raw = (payload as { devices?: unknown }).devices;
  if (!Array.isArray(raw)) return [];
  const result: RegisteredDevice[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const item = entry as Record<string, unknown>;
    const label = typeof item.label === 'string' ? item.label.trim().slice(0, 64) : '';
    if (!label || RAW_IP_RE.test(label) || RAW_UA_RE.test(label)) continue;
    const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim().slice(0, 64) : `dev-${i + 1}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const platform = typeof item.platform === 'string' && !RAW_IP_RE.test(item.platform.trim())
      ? item.platform.trim().slice(0, 32)
      : undefined;
    const last_seen = typeof item.last_seen === 'string' && Number.isFinite(Date.parse(item.last_seen))
      ? item.last_seen
      : null;
    result.push({ id, label, platform, last_seen });
  }
  return result;
};

export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const index = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log(bytes) / Math.log(1024))));
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
};

/** External links may never execute script or load local files. App import schemes are opt-in. */
export const safeExternalUrl = (value?: string | null, appScheme = false): string | undefined => {
  if (!value || [...value].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) return undefined;
  try {
    const url = new URL(value.trim());
    if (['http:', 'https:'].includes(url.protocol)) return url.href;
    if (appScheme && /^[a-z][a-z0-9+.-]*:\/\//i.test(value.trim()) &&
      !['javascript:', 'data:', 'vbscript:', 'file:', 'blob:'].includes(url.protocol)) return value.trim();
  } catch { /* Invalid URL; render no action. */ }
  return undefined;
};
