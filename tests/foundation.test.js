'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const csv = require('../scripts/csv');
const {validDate,transitions} = require('../scripts/backlog');
test('CSV preserves commas, quotes, newlines and Unicode', () => {
  const rows = [{a:'مرحبا, "world"',b:'one\ntwo'}];
  assert.deepEqual(csv.parse(csv.encode(['a','b'],rows)),rows);
});
test('CSV rejects malformed input', () => { assert.throws(()=>csv.parse('a,b\n"bad')); assert.throws(()=>csv.parse('a,b\n1')); });
test('date validation and lifecycle preserve approval boundary', () => {
  assert.equal(validDate('2024-02-29'),true); assert.equal(validDate('2025-02-29'),false);
  assert.deepEqual(transitions.close,[['Awaiting Review'],'Closed']);
});
