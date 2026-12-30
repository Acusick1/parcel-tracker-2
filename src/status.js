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

/** Work out the status from a parcel's history (oldest first). */
export function deliveryStatus(history) {
  if (history.length === 0) {
    return { status: 'unknown', depot: null, since: null, attempts: 0 };
  }

  const final = history.find((scan) => FINAL.has(scan.type));
  const latest = final ?? history[history.length - 1];
  const attempts = history.filter((scan) => scan.type === 'delivery_failed').length;

  return {
    status: STATUS_BY_TYPE[latest.type],
    depot: latest.depot,
    since: latest.at,
    attempts,
  };
}
