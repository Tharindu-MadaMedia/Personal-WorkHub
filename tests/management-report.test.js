'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const csv=require('../Scripts/csv'),inv=require('../Scripts/inventory'),backlog=require('../Scripts/application-backlog'),coverage=require('../Scripts/test-coverage'),builds=require('../Scripts/build-history');
const reportModel=require('../Scripts/report-model');
test('shared project selection and backlog-only applications stay correctly scoped',()=>{
  const input={projects:[{ProjectID:'A',Solution:'S',DisplayName:'Alpha'},{ProjectID:'B',Solution:'S',DisplayName:'Beta'}],functions:[{Solution:'S',Application:'B',FeatureID:'B1',Level:'1',Status:'Completed'}],backlog:[{Solution:'A',Application:'A',Title:'Item',Status:'Backlog'}],testing:[],builds:[],coverage:{S:{inventory:'Pending Onboarding',backlog:'Available',testing:'Pending Onboarding'}}};
  const result=reportModel.create(input,{solution:'A'});assert.deepEqual(result.apps.map(a=>a.id),['A']);assert.equal(result.capabilities.length,0);assert.equal(result.active.length,1);assert.match(result.limitations.join(' '),/business inventory is Pending Onboarding/);
});
test('report hierarchy, charts, period, selected apps and summary totals remain consistent',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hub-management-')),out=path.join(dir,'out');
  const generate=(...args)=>{const r=cp.spawnSync(process.execPath,[path.resolve(__dirname,'../Scripts/generate-report.js'),...args],{env:{...process.env,MADA_PROJECT_HUB_DATA:dir,MADA_PROJECT_HUB_OUTPUT:out},encoding:'utf8'});assert.equal(r.status,0,r.stderr);return fs.readFileSync(path.join(out,'ManagementReport.html'),'utf8');};
  try{
    const base={Solution:'S',Application:'A',Status:'Completed',DeploymentStatus:'Unknown',BusinessBenefit:'Better tracking'};
    csv.write(path.join(dir,'BusinessFunctions.csv'),inv.fields,[
      {...base,FeatureID:'M',Level:'1',MainFunction:'Primary',BusinessDescription:'Grouping description'},
      {...base,FeatureID:'F1',ParentFeatureID:'M',Level:'2',MainFunction:'Primary',BusinessDescription:'Undated achievement',DeploymentStatus:'Production'},
      {...base,FeatureID:'F2',ParentFeatureID:'M',Level:'2',MainFunction:'Primary',BusinessDescription:'Dated achievement',CompletedDate:'2026-02-01',DeploymentStatus:'Production',ProductionDate:'2026-03-01',PRODDeploymentDateBasis:'Package Build Date'},
      {...base,FeatureID:'F3',ParentFeatureID:'M',Level:'2',MainFunction:'Primary',BusinessDescription:'Pending capability',Status:'Awaiting Review'},
      {...base,Application:'B',FeatureID:'B1',Level:'1',MainFunction:'Standalone',BusinessDescription:'Standalone achievement'},
    ]);
    csv.write(path.join(dir,'Projects.csv'),['ProjectID','Solution','DisplayName'],[{ProjectID:'A',Solution:'S',DisplayName:'Application A'},{ProjectID:'B',Solution:'S',DisplayName:'Application B'}]);
    csv.write(path.join(dir,'Backlog.csv'),backlog.fields,[{Solution:'S',Application:'A',BacklogID:'A-BL-00001',Status:'In Progress',Title:'Improve registration'},{Solution:'S',Application:'A',BacklogID:'A-BL-00002',Status:'On Hold',Title:'Debug internal configuration error'}]);
    csv.write(path.join(dir,'BuildHistory.csv'),builds.fields,[]);
    csv.write(path.join(dir,'TestCoverage.csv'),coverage.fields,[{Solution:'S',TestType:'All',TestCasesBuilt:'20',TestCasesExecuted:'20',TestCasesPassed:'19',TestCasesFailed:'1',EvidenceReference:'secret-evidence'},{Solution:'S',Application:'A',FeatureID:'F1',TestType:'Unit',TestCasesBuilt:'3',TestCasesExecuted:'3',TestCasesPassed:'3',TestCasesFailed:'0',EvidenceReference:'secret-evidence'}]);
    const report=generate('--type','overall','--application','A','--application','B');
    assert.match(report,/<strong>2<\/strong><span>Main functions/);assert.match(report,/<strong>4<\/strong><span>Business capabilities/);assert.match(report,/<strong>3<\/strong><span>Completed/);
    assert.match(report,/Undated achievement/);assert.doesNotMatch(report,/Grouping description|Debug internal configuration error|secret-evidence/);
    assert.match(report,/Passed: 19; Failed: 1/);assert.match(report,/Business functionality status/);assert.match(report,/Business delivery by application/);
    assert.match(report,/Main functions by application/);assert.match(report,/Main function names by application/);assert.match(report,/<h4>Application A \(1\)<\/h4><ol><li>Primary<\/li>/);assert.match(report,/<h4>Application B \(1\)<\/h4><ol><li>Standalone<\/li>/);
    const email=fs.readFileSync(path.join(out,'EmailReport.html'),'utf8');assert.doesNotMatch(email,/<svg|<script|secret-evidence/);
    const fragment=fs.readFileSync(path.join(out,'ManagementFragment.html'),'utf8');assert.doesNotMatch(fragment,/<svg|<script/);
    const period=generate('--type','periodic','--application','A','--from','2026-01-01','--to','2026-12-31','--charts','no');
    assert.match(period,/Dated achievement/);assert.doesNotMatch(period,/Undated achievement|<svg|Standalone achievement|Main function names by application/);assert.match(period,/assumed from package build date/);
    const summary=generate('--application','A','--detail','summary');assert.match(summary,/<h1 class="mada-app-title">Application A — Overall Business Functionality Report<\/h1>/);assert.match(summary,/Dated achievement/);assert.doesNotMatch(summary,/Business delivery by application/);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
