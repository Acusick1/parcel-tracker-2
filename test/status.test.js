import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deliveryStatus } from '../src/status.js';

const scan = (type, at, depot = 'Northgate') => ({ type, depot, at: new Date(at) });

test('no scans is unknown', () => {
  assert.equal(deliveryStatus([]).status, 'unknown');
});

test('latest scan decides the status', () => {
  const result = deliveryStatus([
    scan('collected', '2026-12-01T09:00:00Z'),
    scan('arrived', '2026-12-01T18:00:00Z', 'Eastfield'),
  ]);
  assert.equal(result.status, 'at_depot');
  assert.equal(result.depot, 'Eastfield');
});

test('delivered stays delivered even if a stray scan follows', () => {
  const result = deliveryStatus([
    scan('delivered', '2026-12-02T10:00:00Z'),
    scan('arrived', '2026-12-02T12:00:00Z'),
  ]);
  assert.equal(result.status, 'delivered');
});

test('counts failed attempts', () => {
  const result = deliveryStatus([
    scan('delivery_failed', '2026-12-02T10:00:00Z'),
    scan('delivery_failed', '2026-12-03T10:00:00Z'),
  ]);
  assert.equal(result.status, 'awaiting_redelivery');
  assert.equal(result.attempts, 2);
});
