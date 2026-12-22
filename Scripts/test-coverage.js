'use strict';
const csv=require('./csv'), {validDate}=require('./backlog');
const fields='Solution,Application,FeatureID,TestType,TestCasesBuilt,TestCasesExecuted,TestCasesPassed,TestCasesFailed,TestCasesSkipped,LastTestDate,TestedBuildVersion,EvidenceReference'.split(',');
const counts=['TestCasesBuilt','TestCasesExecuted','TestCasesPassed','TestCasesFailed','TestCasesSkipped'];
function validate(raw,solution,features,inventoryAvailable=true){
  const header=raw.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0];
  let parsed;try{parsed=csv.parse(header+'\n'+fields.map(()=> 'x').join(','));}catch{throw Error('Invalid testing columns');}
  if(Object.keys(parsed[0]||{}).join(',')!==fields.join(','))throw Error('Testing columns do not match contract');
  const rows=csv.parse(raw), seen=new Set(), warnings=[];
  const apps=new Set(features.map(f=>f.Application));
  for(const row of rows){
    if(row.Solution!==solution)throw Error('Testing solution does not match registered repository');
    if(!['Unit','Integration','Functional','Regression','E2E','Manual','All'].includes(row.TestType))throw Error('Invalid TestType');
    if(row.TestType==='All'&&row.FeatureID)throw Error('All is reserved for summary rows');
    if(row.TestType!=='All'&&(!row.Application||!row.FeatureID))throw Error('Functionality rows require application and FeatureID');
    if(row.FeatureID&&!features.some(f=>f.Solution===solution&&f.Application===row.Application&&f.FeatureID===row.FeatureID))throw Error(`Unknown feature/application ${row.FeatureID}`);
    if(row.Application&&inventoryAvailable&&!apps.has(row.Application))throw Error(`Unknown application ${row.Application}`);
    if(row.Application&&!inventoryAvailable&&!row.FeatureID)warnings.push(`Application ${row.Application} not verified because inventory is unavailable`);
    if(!row.EvidenceReference.trim())throw Error('EvidenceReference is required');
    const key=JSON.stringify([row.Solution,row.Application,row.FeatureID,row.TestType]);if(seen.has(key))throw Error('Duplicate testing record');seen.add(key);
    for(const k of counts)if(row[k]!==''&&(!/^\d+$/.test(row[k])||!Number.isSafeInteger(Number(row[k]))))throw Error(`Invalid ${k}`);
    if(row.LastTestDate&&!validDate(row.LastTestDate))throw Error('Invalid LastTestDate');
    const [built,executed,passed,failed,skipped]=counts.map(k=>row[k]===''?null:Number(row[k]));
    if(executed!==null&&passed!==null&&failed!==null&&passed+failed!==executed)throw Error('Passed plus failed must equal executed');
    if(executed!==null&&((passed!==null&&passed>executed)||(failed!==null&&failed>executed)))throw Error('Outcome exceeds executed count');
    if(built!==null&&executed!==null&&executed>built)throw Error('Executed exceeds built count');
    if(built!==null&&skipped!==null&&executed!==null&&executed+skipped>built)throw Error('Executed and skipped exceed built count');
    if(executed===null||passed===null||failed===null)warnings.push(`Incomplete outcomes for ${row.Application||'solution'} ${row.FeatureID||'summary'}`);
  }
  return {rows,warnings};
}
function describe(row){
  const number=k=>row[k]===''?'Unknown':row[k];
  let state='Testing information unavailable';
  if(row.TestCasesFailed!==''&&Number(row.TestCasesFailed)>0)state='Tests with failures';
  else if(row.TestCasesExecuted!==''&&Number(row.TestCasesExecuted)>0&&row.TestCasesPassed!==''&&row.TestCasesFailed!==''&&Number(row.TestCasesFailed)===0&&Number(row.TestCasesPassed)===Number(row.TestCasesExecuted))state='Tests executed successfully';
  else if(row.TestCasesBuilt!==''&&Number(row.TestCasesBuilt)>0&&row.TestCasesExecuted==='0')state='Tests implemented but not executed';
  else if(row.TestCasesExecuted!==''&&Number(row.TestCasesExecuted)>0)state='Execution outcomes incomplete';
  const pass=row.TestCasesExecuted!==''&&Number(row.TestCasesExecuted)>0&&row.TestCasesPassed!==''&&row.TestCasesFailed!==''&&Number(row.TestCasesPassed)+Number(row.TestCasesFailed)===Number(row.TestCasesExecuted)?`${(Number(row.TestCasesPassed)*100/Number(row.TestCasesExecuted)).toFixed(1)}%`:'Unknown';
  return {...row,...Object.fromEntries(counts.map(k=>[k,number(k)])),Availability:state,PassRate:pass};
}
module.exports={fields,validate,describe};
