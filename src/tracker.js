import { parseScans } from './events.js';
import { groupByParcel } from './group.js';
import { deliveryStatus } from './status.js';

export function track(rawScans, { now = new Date() } = {}) {
  const parcels = groupByParcel(parseScans(rawScans));
  return [...parcels]
    .map(([parcel, history]) => ({ parcel, ...deliveryStatus(history, now), history }))
    .sort((a, b) => a.parcel.localeCompare(b.parcel));
}

export function findParcel(rawScans, id, options) {
  return track(rawScans, options).find((entry) => entry.parcel === id) ?? null;
}
