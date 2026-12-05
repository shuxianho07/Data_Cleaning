import assert from 'node:assert/strict';
import test from 'node:test';
import { parseCSV } from '../src/csvImport.js';
import { orderTradingRows } from '../src/tradingDates.js';

const expected = [['2026-11-19', 126], ['2026-11-20', 100]];
const imported = text => orderTradingRows(parseCSV(text)).map(({ date, close }) => [date, close]);

test('a separate Time column does not override Date, regardless of header order', () => {
  assert.deepEqual(imported('Date,Time,Close\n2026-11-20,16:00:00,100\n2026-11-19,16:00:00,126'), expected);
  assert.deepEqual(imported('Time,Date,Close\n16:00:00,2026-11-20,100\n16:00:00,2026-11-19,126'), expected);
});

test('Date takes precedence over Timestamp, including overnight timezone offsets', () => {
  assert.deepEqual(imported('Date,Timestamp,Close\n2026-11-20,2026-11-21T01:00:00Z,100\n2026-11-19,2026-11-20T01:00:00Z,126'), expected);
});

test('Timestamp and Time remain usable when they supply the full calendar date', () => {
  const rows = '\n2026-11-20T16:00:00-05:00,100\n2026-11-19T16:00:00-05:00,126';
  assert.deepEqual(imported('Timestamp,Close' + rows), expected);
  assert.deepEqual(imported('Time,Close' + rows), expected);
  assert.deepEqual(imported('Time,Timestamp,Close\n16:00:00,2026-11-20T16:00:00-05:00,100\n16:00:00,2026-11-19T16:00:00-05:00,126'), expected);
});

test('an invalid Date is reported instead of silently falling back', () => {
  assert.throws(() => imported('Date,Timestamp,Close\n,2026-11-20T16:00:00Z,100'), /Missing or invalid date/);
});
