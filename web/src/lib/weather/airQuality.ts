// Current EU CAQI from the live row, guarded against a stopped sensor.
//
// combined_realtime serves the air_quality station's last row forever, so a
// logger that stops writing (wrong IP, device offline) would otherwise keep
// showing its final reading as if it were live. Readings older than
// AQ_STALE_MS are treated as missing.
import { parseUtc } from '$lib/api/client';
import type { CombinedRealtime } from '$lib/api/types';

export const AQ_STALE_MS = 30 * 60_000;

export interface AirQualityNow {
  /** max(CAQI PM2.5, CAQI PM10), or null when missing or stale */
  caqi: number | null;
  /** true when the sensor has a reading, but it is older than AQ_STALE_MS */
  stale: boolean;
  /** when the air-quality station last reported */
  observed: Date | null;
}

export function airQualityNow(c: CombinedRealtime | null | undefined, now: Date): AirQualityNow {
  const observed = parseUtc(c?.air_quality_recorded_at);
  const hasValue = c?.caqi_pm2p5 != null || c?.caqi_pm10 != null;
  const stale = hasValue && (observed == null || now.getTime() - observed.getTime() > AQ_STALE_MS);
  const caqi = hasValue && !stale ? Math.max(c?.caqi_pm2p5 ?? 0, c?.caqi_pm10 ?? 0) : null;
  return { caqi, stale, observed };
}
