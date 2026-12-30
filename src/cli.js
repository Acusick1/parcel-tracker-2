import { readFile } from 'node:fs/promises';
import { track } from './tracker.js';
import { formatSummary, formatHistory } from './format.js';

async function main([file, parcelId]) {
  if (!file) {
    console.error('usage: node src/cli.js <scans.json> [parcel-id]');
    return 2;
  }

  const entries = track(JSON.parse(await readFile(file, 'utf8')));

  if (!parcelId) {
    for (const entry of entries) console.log(formatSummary(entry));
    return 0;
  }

  const entry = entries.find((e) => e.parcel === parcelId);
  if (!entry) {
    console.error(`no scans for ${parcelId}`);
    return 1;
  }
  console.log(formatHistory(entry));
  return 0;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
