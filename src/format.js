const LABELS = {
  unknown: 'Unknown',
  in_transit: 'In transit',
  at_depot: 'At depot',
  out_for_delivery: 'Out for delivery',
  awaiting_redelivery: 'Awaiting redelivery',
  stalled: 'Stalled',
  delivered: 'Delivered',
  returned: 'Returned to sender',
};

export function formatTime(date) {
  return date.toISOString().slice(0, 16).replace('T', ' ');
}

export function formatSummary(entry) {
  const where = entry.depot ? ` (${entry.depot})` : '';
  const tries = entry.attempts > 0 ? `, failed attempts: ${entry.attempts}` : '';
  return `${entry.parcel}  ${LABELS[entry.status]}${where} since ${formatTime(entry.since)}${tries}`;
}

export function formatHistory(entry) {
  const lines = entry.history.map(
    (scan) => `  ${formatTime(scan.at)}  ${scan.type.padEnd(17)} ${scan.depot ?? '-'}`,
  );
  return [formatSummary(entry), ...lines].join('\n');
}
