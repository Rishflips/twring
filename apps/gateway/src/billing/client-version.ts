import type { FastifyRequest } from 'fastify';

/** The lowest app build, per platform, that understands the plan error codes (ADR-057). */
export interface PlanErrorsMinBuild {
  android?: number;
  ios?: number;
}

/**
 * `x-app-version` as the app sends it, `"1.0.1 (56) android"`. The version name changes only per
 * store release and builds before 56 all say 0.1.0, so only the build number in brackets is compared.
 */
const APP_VERSION = /^\S+ \((\d{1,9})\) (android|ios)$/;

/**
 * Whether a client can be sent `minutes_used_up` and `no_minutes` (ADR-057). True for app builds
 * at or above the platform's minimum, and for connectors that send `x-twring-connector-version`
 * (older connectors send no version on HTTP). Anything unknown is treated as old, and an unset
 * minimum means no app build is new enough.
 */
export function supportsPlanErrors(
  request: Pick<FastifyRequest, 'headers'>,
  min: PlanErrorsMinBuild,
): boolean {
  const connector = request.headers['x-twring-connector-version'];
  if (typeof connector === 'string' && connector.length > 0) return true;

  const appVersion = request.headers['x-app-version'];
  if (typeof appVersion !== 'string') return false;
  const match = APP_VERSION.exec(appVersion);
  if (match === null) return false;
  const build = Number(match[1]);
  const minimum = match[2] === 'android' ? min.android : min.ios;
  return minimum !== undefined && build >= minimum;
}
