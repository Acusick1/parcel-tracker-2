const STATUS_BY_TYPE = {
  collected: 'in_transit',
  arrived: 'at_depot',
  departed: 'in_transit',
  out_for_delivery: 'out_for_delivery',
  delivery_failed: 'awaiting_redelivery',
  delivered: 'delivered',
  returned: 'returned',
};

// Once a parcel reaches one of these, later scans are noise.
const FINAL = new Set(['delivered', 'returned']);

// A parcel not yet final with no scan for this long is reported as stalled.
export const STALLED_AFTER_MS = 5 * 24 * 60 * 60 * 1000;

/**
 * Work out the status from a parcel's history (oldest first).
 * `now` is when the status is being worked out; pass it in to get a stable answer.
 */
export function deliveryStatus(history, now = new Date()) {
  if (history.length === 0) {
    return { status: 'unknown', depot: null, since: null, attempts: 0 };
  }

  const final = history.find((scan) => FINAL.has(scan.type));
  const latest = final ?? history[history.length - 1];
  const attempts = history.filter((scan) => scan.type === 'delivery_failed').length;
  const stalled = !final && now - latest.at >= STALLED_AFTER_MS;

  return {
    status: stalled ? 'stalled' : STATUS_BY_TYPE[latest.type],
    depot: latest.depot,
    since: latest.at,
    attempts,
  };
}
