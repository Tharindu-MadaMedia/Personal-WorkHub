'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), csv=require('../Scripts/csv'), inventory=require('../Scripts/inventory');
test('inventory validates headers, hierarchy, statuses and dates',()=>{
  const root={Solution:'S',Application:'A',FeatureID:'M',Level:'1',Status:'Completed',CompletedDate:'2026-01-01'};
  const child={Solution:'S',Application:'A',FeatureID:'C',ParentFeatureID:'M',Level:'2',Status:'In Progress'};
  assert.equal(inventory.validate(csv.encode(inventory.fields,[root,child]),'S').length,2);
  assert.throws(()=>inventory.validate(csv.encode(inventory.fields,[root,{...child,ParentFeatureID:'missing'}]),'S'));
  assert.throws(()=>inventory.validate(csv.encode(inventory.fields,[root,{...child,Status:'Invalid'}]),'S'));
  assert.throws(()=>inventory.validate(csv.encode(inventory.fields,[{...root,CompletedDate:'2026-02-30'}]),'S'));
  assert.throws(()=>inventory.validate(csv.encode(['Solution'],[{Solution:'S'}]),'S'));
});
