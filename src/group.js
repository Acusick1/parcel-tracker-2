/**
 * Group scans by parcel, oldest first. The handhelds sometimes upload the same
 * scan twice after losing signal, so exact repeats are dropped here.
 */
export function groupByParcel(scans) {
  const parcels = new Map();
  const seen = new Set();

  for (const scan of scans) {
    const key = [scan.parcel, scan.type, scan.depot, scan.at.getTime()].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    if (!parcels.has(scan.parcel)) parcels.set(scan.parcel, []);
    parcels.get(scan.parcel).push(scan);
  }

  for (const history of parcels.values()) {
    history.sort((a, b) => a.at - b.at);
  }
  return parcels;
}
