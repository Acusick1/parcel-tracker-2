import { parseScans } from './events.js';
import { groupByParcel } from './group.js';
import { deliveryStatus } from './status.js';

export function track(rawScans) {
  const parcels = groupByParcel(parseScans(rawScans));
  return [...parcels]
    .map(([parcel, history]) => ({ parcel, ...deliveryStatus(history), history }))
    .sort((a, b) => a.parcel.localeCompare(b.parcel));
}

export function findParcel(rawScans, id) {
  return track(rawScans).find((entry) => entry.parcel === id) ?? null;
}
