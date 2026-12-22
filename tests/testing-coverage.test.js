'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), csv=require('../Scripts/csv'), testing=require('../Scripts/test-coverage');
const features=[{Solution:'S',Application:'A',FeatureID:'F1'},{Solution:'S',Application:'B',FeatureID:'F2'}];
const summary={Solution:'S',TestType:'All',EvidenceReference:'test-results'};
const feature={Solution:'S',Application:'A',FeatureID:'F1',TestType:'Unit',EvidenceReference:'suite',TestCasesBuilt:'5',TestCasesExecuted:'4',TestCasesPassed:'3',TestCasesFailed:'1',TestCasesSkipped:'1'};
const encode=rows=>csv.encode(testing.fields,rows);
test('validates summaries, features and application identity without double counting',()=>{
  const rows=[summary,{...summary,Application:'A'},feature,{...feature,Application:'B',FeatureID:'F2'}];
  const result=testing.validate(encode(rows),'S',features);
  assert.equal(result.rows.length,4);assert.throws(()=>testing.validate(encode([feature,feature]),'S',features));
  assert.throws(()=>testing.validate(encode([{...feature,FeatureID:'missing'}]),'S',features));
  assert.throws(()=>testing.validate(encode([{...feature,Application:'B'}]),'S',features));
  assert.throws(()=>testing.validate(encode([{...feature,TestType:'All'}]),'S',features));
  assert.throws(()=>testing.validate(encode([{...summary,Application:'unknown'}]),'S',features));
});
test('distinguishes zero from unknown and rejects impossible counts and dates',()=>{
  const unknown=testing.validate(encode([summary]),'S',features);assert.ok(unknown.warnings.length);assert.equal(testing.describe(unknown.rows[0]).TestCasesBuilt,'Unknown');
  const zero=testing.validate(encode([{...summary,TestCasesBuilt:'0',TestCasesExecuted:'0',TestCasesPassed:'0',TestCasesFailed:'0'}]),'S',features).rows[0];
  assert.equal(testing.describe(zero).TestCasesBuilt,'0');assert.equal(testing.describe(feature).Availability,'Tests with failures');
  assert.throws(()=>testing.validate(encode([{...feature,TestCasesFailed:'0'}]),'S',features));
  assert.throws(()=>testing.validate(encode([{...feature,TestCasesBuilt:'-1'}]),'S',features));
  assert.throws(()=>testing.validate(encode([{...feature,LastTestDate:'2026-02-30'}]),'S',features));
  assert.throws(()=>testing.validate(encode([{...feature,EvidenceReference:''}]),'S',features));
});
