import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatSummary } from '../src/format.js';

test('stalled shows as "Stalled" with the last depot and time', () => {
  const line = formatSummary({
    parcel: 'PT-1',
    status: 'stalled',
    depot: 'Millbrook hub',
    since: new Date('2026-12-14T17:40:00Z'),
    attempts: 0,
  });
  assert.equal(line, 'PT-1  Stalled (Millbrook hub) since 2026-12-14 17:40');
});
