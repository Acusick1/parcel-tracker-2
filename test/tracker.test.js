import { test } from 'node:test';
import assert from 'node:assert/strict';
import { track, findParcel } from '../src/tracker.js';

const scans = [
  { parcel: 'PT-2', type: 'arrived', depot: 'Eastfield', at: '2026-12-03T10:00:00Z' },
  { parcel: 'PT-1', type: 'collected', depot: 'Northgate', at: '2026-12-02T10:00:00Z' },
  { parcel: 'PT-2', type: 'collected', depot: 'Northgate', at: '2026-12-02T10:00:00Z' },
  { parcel: 'PT-2', type: 'arrived', depot: 'Eastfield', at: '2026-12-03T10:00:00Z' },
];

test('one entry per parcel, sorted by id', () => {
  assert.deepEqual(track(scans).map((e) => e.parcel), ['PT-1', 'PT-2']);
});

test('repeat uploads are dropped and history is in time order', () => {
  const entry = findParcel(scans, 'PT-2');
  assert.deepEqual(entry.history.map((s) => s.type), ['collected', 'arrived']);
});

test('unknown parcel gives null', () => {
  assert.equal(findParcel(scans, 'PT-9'), null);
});

test('rejects a scan with an unknown type', () => {
  assert.throws(() => track([{ parcel: 'PT-1', type: 'lost', at: '2026-12-02' }]), /unknown type/);
});

test('now is passed through to the status', () => {
  const early = findParcel(scans, 'PT-2', { now: new Date('2026-12-04T10:00:00Z') });
  assert.equal(early.status, 'at_depot');
  const late = findParcel(scans, 'PT-2', { now: new Date('2026-12-08T10:00:00Z') });
  assert.equal(late.status, 'stalled');
  assert.equal(late.depot, 'Eastfield');
});
