export const EVENT_TYPES = [
  'collected',
  'arrived',
  'departed',
  'out_for_delivery',
  'delivery_failed',
  'delivered',
  'returned',
];

export class ScanError extends Error {
  constructor(message, index) {
    super(`scan ${index}: ${message}`);
    this.name = 'ScanError';
    this.index = index;
  }
}

/** Check one raw scan and return it with `at` turned into a Date. */
export function parseScan(raw, index = 0) {
  if (!raw || typeof raw !== 'object') throw new ScanError('not an object', index);
  const { parcel, type, depot, at } = raw;
  if (typeof parcel !== 'string' || parcel === '') {
    throw new ScanError('missing parcel id', index);
  }
  if (!EVENT_TYPES.includes(type)) {
    throw new ScanError(`unknown type "${type}"`, index);
  }
  const when = new Date(at);
  if (Number.isNaN(when.getTime())) {
    throw new ScanError(`bad timestamp "${at}"`, index);
  }
  return { parcel, type, depot: depot ?? null, at: when };
}

export function parseScans(list) {
  if (!Array.isArray(list)) throw new TypeError('expected an array of scans');
  return list.map(parseScan);
}
