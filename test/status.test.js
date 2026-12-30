import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deliveryStatus } from '../src/status.js';

const scan = (type, at, depot = 'Northgate') => ({ type, depot, at: new Date(at) });
const NOW = new Date('2026-12-04T12:00:00Z');
const HOUR = 60 * 60 * 1000;
const hoursBefore = (hours) => new Date(NOW - hours * HOUR).toISOString();

test('no scans is unknown', () => {
  assert.equal(deliveryStatus([], NOW).status, 'unknown');
});

test('latest scan decides the status', () => {
  const result = deliveryStatus([
    scan('collected', '2026-12-01T09:00:00Z'),
    scan('arrived', '2026-12-01T18:00:00Z', 'Eastfield'),
  ], NOW);
  assert.equal(result.status, 'at_depot');
  assert.equal(result.depot, 'Eastfield');
});

test('delivered stays delivered even if a stray scan follows', () => {
  const result = deliveryStatus([
    scan('delivered', '2026-12-02T10:00:00Z'),
    scan('arrived', '2026-12-02T12:00:00Z'),
  ], NOW);
  assert.equal(result.status, 'delivered');
});

test('counts failed attempts', () => {
  const result = deliveryStatus([
    scan('delivery_failed', '2026-12-02T10:00:00Z'),
    scan('delivery_failed', '2026-12-03T10:00:00Z'),
  ], NOW);
  assert.equal(result.status, 'awaiting_redelivery');
  assert.equal(result.attempts, 2);
});

test('no scan for exactly 120 hours is stalled, keeping the last depot and time', () => {
  const last = hoursBefore(120);
  const result = deliveryStatus([
    scan('collected', hoursBefore(130)),
    scan('arrived', last, 'Millbrook hub'),
  ], NOW);
  assert.equal(result.status, 'stalled');
  assert.equal(result.depot, 'Millbrook hub');
  assert.deepEqual(result.since, new Date(last));
});

test('just under 120 hours keeps the normal status', () => {
  const result = deliveryStatus([scan('arrived', new Date(NOW - 120 * HOUR + 1))], NOW);
  assert.equal(result.status, 'at_depot');
});

test('any non-final status can stall', () => {
  for (const type of ['collected', 'departed', 'out_for_delivery', 'delivery_failed']) {
    assert.equal(deliveryStatus([scan(type, hoursBefore(200))], NOW).status, 'stalled', type);
  }
});

test('delivered and returned parcels are never stalled', () => {
  assert.equal(deliveryStatus([scan('delivered', hoursBefore(500))], NOW).status, 'delivered');
  assert.equal(deliveryStatus([scan('returned', hoursBefore(500))], NOW).status, 'returned');
  const strayAfterDelivery = deliveryStatus([
    scan('delivered', hoursBefore(500)),
    scan('arrived', hoursBefore(400)),
  ], NOW);
  assert.equal(strayAfterDelivery.status, 'delivered');
});

test('now defaults to the current time', () => {
  assert.equal(deliveryStatus([scan('arrived', new Date())]).status, 'at_depot');
  assert.equal(deliveryStatus([scan('arrived', '2000-01-01T00:00:00Z')]).status, 'stalled');
});
