import assert from 'node:assert/strict';
import test from 'node:test';
import { SSF } from 'xlsx';
import { normalizeTradingDate, orderTradingRows, spreadsheetTradingDate } from '../src/tradingDates.js';

test('sorts regular, reversed and shuffled daily rows without changing the source', () => {
  const rows = [
    { date: '2026-11-16', close: 100 },
    { date: '2026-11-17', close: null },
    { date: '2026-11-18', close: 125 },
    { date: '2026-11-19', close: 126 },
    { date: '2026-11-20', close: 100 },
  ];
  const reversed = rows.toReversed();
  assert.deepEqual(orderTradingRows(rows), rows);
  assert.deepEqual(orderTradingRows(reversed), rows);
  assert.deepEqual(orderTradingRows([rows[3], rows[2], rows[0], rows[4], rows[1]]), rows);
  assert.equal(reversed[0].date, '2026-11-20');
});
test('normalizes supported formats without moving the source calendar day', () => {
  for (const value of ['2026-11-20', '"2026-11-20"', '2026/11/20', '11/20/2026', '2026-11-20T23:55:00-05:00']) {
    assert.equal(normalizeTradingDate(value), '2026-11-20');
  }
  assert.equal(normalizeTradingDate('2028-02-29'), '2028-02-29');
  assert.equal(normalizeTradingDate('2026-02-29'), null);
  assert.equal(normalizeTradingDate('2026-11-20T25:00:00'), null);
});
test('handles Excel numeric dates in both workbook epochs', () => {
  const serial = (Date.UTC(2026, 10, 20) - Date.UTC(1899, 11, 30)) / 86400000;
  assert.equal(spreadsheetTradingDate(serial + 0.75, SSF.parse_date_code, false), '2026-11-20');
  assert.equal(spreadsheetTradingDate(serial - 1462, SSF.parse_date_code, true), '2026-11-20');
  assert.equal(spreadsheetTradingDate(60, SSF.parse_date_code, false), null);
});
test('rejects undated or ambiguous daily rows rather than guessing a previous close', () => {
  assert.throws(() => orderTradingRows([{ date: '' }]), /data row 1/);
  assert.throws(() => orderTradingRows([{ date: '2026-04-31' }]), /data row 1/);
  assert.throws(() => orderTradingRows([{ date: '2026-11-20' }, { date: '11/20/2026' }]), /Duplicate trading date 2026-11-20/);
});
