'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const csv=require('../Scripts/csv'), inv=require('../Scripts/inventory'), app=require('../Scripts/application-backlog'), {sync}=require('../Scripts/sync'), builds=require('../Scripts/build-history');
const testing=require('../Scripts/test-coverage');
test('shared repository backlog accepts validated application prefixes and reports every invalid record',()=>{
  const projects=[{ProjectID:'WORKDASH'},{ProjectID:'ACTION'},{ProjectID:'ROADWORKS'}];
  const features=[{Solution:'S',Application:'LEAVEPLAN'},{Solution:'S',Application:'APPHUB'},{Solution:'OTHER',Application:'OTHERAPP'}];
  const row=(prefix)=>({BacklogID:`${prefix}-BL-00001`,Solution:'S',Application:prefix,Title:'Item',Priority:'Normal',Status:'Awaiting Review'});
  const valid=['WORKDASH','ACTION','ROADWORKS','LEAVEPLAN','APPHUB'].map(row);
  assert.equal(app.validate(csv.encode(app.fields,valid),projects,'S',features).length,5);
  const invalid=[{...row('LEAVEPLAN'),Application:'APPHUB'},{...row('OTHERAPP'),Status:'Unknown'}];
  assert.throws(()=>app.validate(csv.encode(app.fields,invalid),projects,'S',features),error=>{
    assert.match(error.message,/Record 2.*LEAVEPLAN/);assert.match(error.message,/Record 3.*OTHERAPP.*Status is invalid/);return true;
  });
  assert.throws(()=>app.validate(csv.encode(app.fields,[row('LEAVEPLAN'),row('LEAVEPLAN')]),projects,'S',features),/duplicated/);
});
test('both inventory versions preserve hierarchy and validate assumed versus actual dates',()=>{
  const main={Solution:'S',Application:'App',FeatureID:'F1',Level:'1',Status:'Completed',DeploymentStatus:'Production'};
  const sub={Solution:'S',Application:'App',FeatureID:'F2',ParentFeatureID:'F1',Level:'2',Status:'Completed',DeploymentStatus:'Production',ProductionDate:'2026-01-02',PRODBuildDate:'2026-01-02',PRODBuildVersion:'1',PRODDeploymentDateBasis:'Package Build Date'};
  assert.equal(inv.validate(csv.encode(inv.fields,[main,sub]),'S')[1].PRODBuildVersion,'1');
  assert.equal(inv.validate(csv.encode(inv.legacyFields,[main]),'S')[0].PRODBuildVersion,'');
  assert.throws(()=>inv.validate(csv.encode(inv.fields,[main,{...sub,PRODBuildDate:'2026-01-03'}]),'S'));
  assert.throws(()=>inv.validate(csv.encode(inv.fields,[main,{...sub,DeploymentStatus:'Not Deployed'}]),'S'));
  assert.throws(()=>inv.validate(csv.encode(inv.fields,[main,{...sub,FeatureID:'F1'}]),'S'));
  assert.equal(inv.validate(csv.encode(inv.fields,[main,{...sub,PRODDeploymentDateBasis:'Actual'}]),'S')[1].PRODDeploymentDateBasis,'Actual');
});
test('enabled testing repository syncs valid test rows and reports unresolved cross-application references',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'hub-testing-sync-')),repo=path.join(root,'repo'),data=path.join(root,'data');
  try{
    fs.mkdirSync(repo);fs.mkdirSync(data);fs.mkdirSync(path.join(repo,'reports','management'),{recursive:true});
    csv.write(path.join(data,'Projects.csv'),['ProjectID','Solution','Enabled','RepositoryPath'],[{ProjectID:'TESTING',Solution:'MADA_AutomatedTesting',Enabled:'true',RepositoryPath:repo},{ProjectID:'DISABLED',Solution:'Manual',Enabled:'false',RepositoryPath:''},{ProjectID:'NOPATH',Solution:'NoPath',Enabled:'true',RepositoryPath:''}]);
    csv.write(path.join(data,'Backlog.csv'),app.fields,[]);csv.write(path.join(data,'BuildHistory.csv'),builds.fields,[]);
    csv.write(path.join(repo,'reports','management','MADA_AutomatedTesting_BusinessFunctionalityInventory.csv'),inv.fields,[{Solution:'MADA_AutomatedTesting',Application:'TESTING',FeatureID:'T-1',Level:'1',Status:'Completed'}]);
    csv.write(path.join(repo,'TEST_COVERAGE.csv'),testing.fields,[{Solution:'MADA_AutomatedTesting',TestType:'All',TestCasesBuilt:'2',EvidenceReference:'summary'},{Solution:'MADA_AutomatedTesting',Application:'TESTING',FeatureID:'T-1',TestType:'Unit',TestCasesBuilt:'1',EvidenceReference:'suite'},{Solution:'MADA_AutomatedTesting',Application:'LETTER',FeatureID:'T-1',TestType:'E2E',EvidenceReference:'mismatched application'},{Solution:'MADA_AutomatedTesting',Application:'LETTER',TestType:'All',EvidenceReference:'unverified target application'}]);
    const result=sync(data);assert.equal(result.coverage.MADA_AutomatedTesting.testing,'Partial: validation errors');assert.equal(csv.read(path.join(data,'TestCoverage.csv')).length,2);
    assert.ok(result.results.some(x=>x.includes('2 rejected')));assert.ok(result.results.some(x=>x.includes('DISABLED: skipped (disabled)')));assert.ok(result.results.some(x=>x.includes('NOPATH: skipped (no repository path configured)')));
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('unique application backlog IDs and shared repository synchronize without writing sources or legacy',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'hub-consolidate-')), repo=path.join(root,'repo'), data=path.join(root,'data');
  try{
    fs.mkdirSync(repo);fs.mkdirSync(data);fs.mkdirSync(path.join(repo,'reports','management'),{recursive:true});
    const projects=[{ProjectID:'A',Solution:'S',Enabled:'true',RepositoryPath:repo},{ProjectID:'B',Solution:'S',Enabled:'true',RepositoryPath:repo}];
    csv.write(path.join(data,'Projects.csv'),['ProjectID','Solution','Enabled','RepositoryPath'],projects);
    csv.write(path.join(data,'Backlog.csv'),app.fields,[]); csv.write(path.join(data,'BuildHistory.csv'),builds.fields,[]);
    fs.writeFileSync(path.join(data,'LegacyBacklog.csv'),'untouched legacy');
    const rows=[{BacklogID:'A-BL-00001',Solution:'A',Application:'One',Title:'First',Priority:'Normal',Status:'Backlog'},{BacklogID:'B-BL-00001',Solution:'B',Application:'Two',Title:'Second',Priority:'High',Status:'In Progress'}];
    csv.write(path.join(repo,'BACKLOG.csv'),app.fields,rows); const before=fs.readFileSync(path.join(repo,'BACKLOG.csv'),'utf8');
    csv.write(path.join(repo,'reports','management','S_BusinessFunctionalityInventory.csv'),inv.fields,[{Solution:'S',Application:'One',FeatureID:'M1',Level:'1',Status:'Completed'},{Solution:'S',Application:'Two',FeatureID:'M2',Level:'1',Status:'Planned'}]);
    fs.writeFileSync(path.join(repo,'PROJECT_STATUS.json'),JSON.stringify({schemaVersion:1,repository:'S',projects:[{projectKey:'A'},{projectKey:'B'}]}));
    const result=sync(data);assert.equal(result.coverage.S.backlog,'Available');assert.equal(result.coverage.S.testing,'Pending Onboarding');assert.equal(csv.read(path.join(data,'TestCoverage.csv')).length,0);assert.equal(csv.read(path.join(data,'Backlog.csv')).length,2);assert.equal(csv.read(path.join(data,'BusinessFunctions.csv')).length,2);
    csv.write(path.join(repo,'TEST_COVERAGE.csv'),testing.fields,[{Solution:'S',TestType:'All',TestCasesBuilt:'0',EvidenceReference:'inventory'},{Solution:'S',Application:'Two',FeatureID:'M2',TestType:'Unit',TestCasesBuilt:'2',EvidenceReference:'suite'}]);
    const testSource=fs.readFileSync(path.join(repo,'TEST_COVERAGE.csv'),'utf8');const second=sync(data);assert.equal(second.coverage.S.testing,'Available');assert.equal(csv.read(path.join(data,'TestCoverage.csv')).length,2);assert.equal(fs.readFileSync(path.join(repo,'TEST_COVERAGE.csv'),'utf8'),testSource);
    assert.equal(fs.readFileSync(path.join(repo,'BACKLOG.csv'),'utf8'),before);assert.equal(fs.readFileSync(path.join(data,'LegacyBacklog.csv'),'utf8'),'untouched legacy');
    assert.throws(()=>app.validate(csv.encode(app.fields,[rows[0],rows[0]]),projects,'S'));
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});
