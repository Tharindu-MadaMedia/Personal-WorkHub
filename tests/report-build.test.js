'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), os=require('node:os'), cp=require('node:child_process');
const csv=require('../Scripts/csv'), build=require('../Scripts/build-history');
test('build adapter reads approved manifests and keeps deployment evidence separate',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hub-build-'));
  try {
    const target=path.join(dir,'releases','development','one');fs.mkdirSync(target,{recursive:true});
    fs.writeFileSync(path.join(target,'build-manifest.json'),JSON.stringify({developmentVersion:'1.0',builtUtc:'2026-02-03T00:00:00Z',packageFileName:'test.sppkg',deploymentStatus:'Pending'}));
    const result=build.scan(dir,'Fixture');assert.equal(result.rows.length,1);assert.equal(result.rows[0].BuildDate,'2026-02-03');assert.equal(result.rows[0].DeploymentStatus,'Pending');assert.equal(result.rows[0].DeploymentDate,'');
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
test('reports filter dates and escape business content without exposing technical fields',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hub-report-')),out=path.join(dir,'out');
  try {
    const fields='Solution,Application,FeatureID,ParentFeatureID,Level,MainFunction,SubFunction,BusinessDescription,BusinessBenefit,Status,CompletedDate,DeploymentStatus,ProductionDate,TargetDate,DisplayOrder,EvidenceReference'.split(',');
    csv.write(path.join(dir,'BusinessFunctions.csv'),fields,[{Solution:'Fixture',Application:'A',FeatureID:'M',Level:'1',MainFunction:'Main',Status:'Completed'}, {Solution:'Fixture',Application:'A',FeatureID:'F1',ParentFeatureID:'M',Level:'2',MainFunction:'Main',BusinessDescription:'<script>danger</script>',Status:'Completed',CompletedDate:'2026-04-01',EvidenceReference:'SECRET-PATH'}, {Solution:'Fixture',Application:'A',FeatureID:'F2',ParentFeatureID:'M',Level:'2',MainFunction:'Main',BusinessDescription:'out-of-range',Status:'Completed',CompletedDate:'2025-01-01'}]);
    csv.write(path.join(dir,'Projects.csv'),['ProjectID','Solution'],[{ProjectID:'X',Solution:'Fixture'}]);
    csv.write(path.join(dir,'Backlog.csv'),['ID','Solution'],[]);
    csv.write(path.join(dir,'BuildHistory.csv'),['Solution','Version','PackagePath'],[{Solution:'Fixture',Version:'SECRET-VERSION',PackagePath:'SECRET-PATH'}]);
    csv.write(path.join(dir,'TestCoverage.csv'),['Solution','Application','FeatureID','TestType','TestCasesBuilt','EvidenceReference'],[{Solution:'Fixture',Application:'A',FeatureID:'F',TestType:'Unit',TestCasesBuilt:'0',EvidenceReference:'SECRET-TEST-EVIDENCE'}]);
    const run=cp.spawnSync(process.execPath,[path.resolve(__dirname,'../Scripts/generate-report.js'),'--type','periodic','--solution','X','--from','2026-01-01','--to','2026-12-31'],{env:{...process.env,MADA_PROJECT_HUB_DATA:dir,MADA_PROJECT_HUB_OUTPUT:out},encoding:'utf8'});
    assert.equal(run.status,0,run.stderr);
    for(const name of ['ManagementReport.html','EmailReport.html']){const html=fs.readFileSync(path.join(out,name),'utf8');assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>|SECRET-PATH|SECRET-VERSION|SECRET-TEST-EVIDENCE|out-of-range/);}
    assert.match(fs.readFileSync(path.join(out,'TechnicalReport.html'),'utf8'),/SECRET-VERSION/);
    assert.match(fs.readFileSync(path.join(out,'TechnicalReport.html'),'utf8'),/SECRET-TEST-EVIDENCE/);
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
test('pipeline report includes undated in-progress capabilities and excludes dated achievements',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hub-pipeline-')),out=path.join(dir,'out');
  try{
    const fields='Solution,Application,FeatureID,ParentFeatureID,Level,MainFunction,SubFunction,BusinessDescription,BusinessBenefit,Status,CompletedDate,DeploymentStatus,ProductionDate,TargetDate,DisplayOrder,EvidenceReference'.split(',');
    csv.write(path.join(dir,'BusinessFunctions.csv'),fields,[{Solution:'S',Application:'A',FeatureID:'M',Level:'1',MainFunction:'Main',Status:'Completed'},{Solution:'S',Application:'A',FeatureID:'F1',ParentFeatureID:'M',Level:'2',MainFunction:'Main',BusinessDescription:'Active capability',Status:'In Progress'},{Solution:'S',Application:'A',FeatureID:'F2',ParentFeatureID:'M',Level:'2',MainFunction:'Main',BusinessDescription:'Finished capability',Status:'Completed',CompletedDate:'2026-01-10'}]);
    csv.write(path.join(dir,'Projects.csv'),['ProjectID','Solution'],[{ProjectID:'X',Solution:'S'}]);
    csv.write(path.join(dir,'Backlog.csv'),['ID','Solution'],[]);csv.write(path.join(dir,'BuildHistory.csv'),['Solution'],[]);
    const r=cp.spawnSync(process.execPath,[path.resolve(__dirname,'../Scripts/generate-report.js'),'--type','pipeline','--from','2026-01-01','--to','2026-12-31'],{env:{...process.env,MADA_PROJECT_HUB_DATA:dir,MADA_PROJECT_HUB_OUTPUT:out},encoding:'utf8'});
    assert.equal(r.status,0,r.stderr);const html=fs.readFileSync(path.join(out,'ManagementReport.html'),'utf8');assert.match(html,/Active capability/);assert.doesNotMatch(html,/Finished capability/);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
