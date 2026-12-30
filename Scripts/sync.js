'use strict';
const fs = require('node:fs');
const path = require('node:path');
const csv = require('./csv');
const builds = require('./build-history');
const inventory = require('./inventory');
const appBacklog = require('./application-backlog');
const testing = require('./test-coverage');
const root = path.resolve(__dirname, '..');
function sync(data=path.join(root,'Data')) {
const projects = csv.read(path.join(data, 'Projects.csv'));
const backlogFile=path.join(data,'Backlog.csv');
const oldBacklog=csv.read(backlogFile);
if(oldBacklog.some(r=>Object.hasOwn(r,'ID'))&&!fs.existsSync(path.join(data,'LegacyBacklog.csv'))) throw Error('Archive the existing central backlog as LegacyBacklog.csv before synchronization.');
const groups = new Map(), skipped=[];
for (const p of projects) {
  if(p.Enabled!=='true') {skipped.push(`${p.ProjectID}: skipped (disabled)`);continue;}
  if(!p.RepositoryPath) {skipped.push(`${p.ProjectID}: skipped (no repository path configured)`);continue;}
  const key = path.resolve(p.RepositoryPath).toLowerCase();
  if (!groups.has(key)) groups.set(key, []); groups.get(key).push(p);
}
const statuses = {}, results = [...skipped], consolidated = [], buildRows=[], backlogRows=[], testingRows=[], coverage={};
const oldBuilds=csv.read(path.join(data,'BuildHistory.csv'));
function checked(base, relative) {
  const source = path.join(base, relative);
  const realBase = fs.realpathSync(base), realSource = fs.realpathSync(source);
  if (realSource !== realBase && !realSource.toLowerCase().startsWith((realBase + path.sep).toLowerCase())) throw new Error('Source resolves outside approved repository');
  return realSource;
}
for (const entries of groups.values()) {
  const base = entries[0].RepositoryPath, solution = entries[0].Solution;
  coverage[solution]={inventory:'Pending Onboarding',backlog:'Pending Onboarding',testing:'Pending Onboarding'};
  try {
    if (fs.realpathSync(base).toLowerCase() !== path.resolve(base).toLowerCase()) throw new Error('Repository path resolves through a link');
    const result=builds.scan(base,solution); buildRows.push(...result.rows);
    results.push(`${solution}: ${result.rows.length} build or package records`);
    results.push(...result.warnings.map(w=>`${solution}: ${w}`));
  } catch(e) { buildRows.push(...oldBuilds.filter(r=>r.Solution===solution)); results.push(`${solution}: build sources unavailable (${e.message}); previous rows retained`); }
  try {
    if (fs.realpathSync(base).toLowerCase() !== path.resolve(base).toLowerCase()) throw new Error('Repository path resolves through a link');
    const status = JSON.parse(fs.readFileSync(checked(base, 'PROJECT_STATUS.json'), 'utf8'));
    if (status.schemaVersion !== 1 || status.repository !== solution || !Array.isArray(status.projects)) throw new Error('Invalid status contract');
    for (const p of entries) { const match = status.projects.filter(s => s.projectKey === p.ProjectID); if (match.length === 1) statuses[p.ProjectID] = match[0]; else results.push(`${p.ProjectID}: status not available`); }
  } catch (e) { results.push(`${solution}: status unavailable (${e.message})`); }
  try {
    if (fs.realpathSync(base).toLowerCase() !== path.resolve(base).toLowerCase()) throw new Error('Repository path resolves through a link');
    const file = checked(base, path.join('reports','management',`${solution}_BusinessFunctionalityInventory.csv`));
    const rows = inventory.validate(fs.readFileSync(file, 'utf8'),solution);
    consolidated.push(...rows); coverage[solution].inventory='Available'; results.push(`${solution}: ${rows.length} business functions`);
  } catch (e) {
    if(e.code!=='ENOENT')coverage[solution].inventory='Invalid or unavailable';
    results.push(`${solution}: inventory ${coverage[solution].inventory} (${e.message})`);
  }
  try {
    if (fs.realpathSync(base).toLowerCase() !== path.resolve(base).toLowerCase()) throw new Error('Repository path resolves through a link');
    const file=checked(base,'BACKLOG.csv'), rows=appBacklog.validate(fs.readFileSync(file,'utf8'),entries,solution,consolidated.filter(r=>r.Solution===solution));
    backlogRows.push(...rows);coverage[solution].backlog='Available';results.push(`${solution}: ${rows.length} backlog items`);
  } catch(e) {if(e.code!=='ENOENT')coverage[solution].backlog='Invalid or unavailable';results.push(`${solution}: backlog ${coverage[solution].backlog} (${e.message})`);}
  try {
    if(fs.realpathSync(base).toLowerCase()!==path.resolve(base).toLowerCase())throw Error('Repository path resolves through a link');
    const file=checked(base,'TEST_COVERAGE.csv');
    const raw=fs.readFileSync(file,'utf8'), features=consolidated.filter(r=>r.Solution===solution), inventoryAvailable=coverage[solution].inventory==='Available';
    let result, rejected=[];
    try { result=testing.validate(raw,solution,features,inventoryAvailable); }
    catch(e) {
      if(!/^(Unknown feature\/application|Unknown application) /.test(e.message)) throw e;
      // Keep the contract strict. Retain independently valid rows and report unresolved cross-application references.
      testing.validate(csv.encode(testing.fields,[]),solution,features,inventoryAvailable);
      const valid=[];
      for(const row of csv.parse(raw)) {
        try { testing.validate(csv.encode(testing.fields,[row]),solution,features,inventoryAvailable); valid.push(row); }
        catch(error) { if(!/^(Unknown feature\/application|Unknown application) /.test(error.message)) throw error; rejected.push(`${row.Application||'(solution)'} / ${row.FeatureID||'(summary)'}: ${error.message}`); }
      }
      result=testing.validate(csv.encode(testing.fields,valid),solution,features,inventoryAvailable);
    }
    testingRows.push(...result.rows);coverage[solution].testing=rejected.length?'Partial: validation errors':'Available';results.push(`${solution}: ${result.rows.length} testing rows${rejected.length?`; ${rejected.length} rejected`:''}`);results.push(...rejected.map(w=>`${solution}: testing row rejected: ${w}`));results.push(...result.warnings.map(w=>`${solution}: ${w}`));
  } catch(e) {if(e.code!=='ENOENT')coverage[solution].testing='Invalid or unavailable';results.push(`${solution}: testing ${coverage[solution].testing} (${e.message})`);}
}
const processed = new Set([...groups.values()].map(x=>x[0].Solution));
if(new Set(backlogRows.map(r=>r.BacklogID)).size!==backlogRows.length) throw Error('Duplicate backlog IDs across repositories; synchronization stopped.');
csv.write(path.join(data, 'BusinessFunctions.csv'), inventory.fields, consolidated);
csv.write(backlogFile,appBacklog.fields,backlogRows);
csv.write(path.join(data,'TestCoverage.csv'),testing.fields,testingRows);
buildRows.push(...oldBuilds.filter(r=>!processed.has(r.Solution)));
csv.write(path.join(data,'BuildHistory.csv'),builds.fields,buildRows);
fs.writeFileSync(path.join(data, 'SyncStatus.json'), JSON.stringify({refreshedAt:new Date().toISOString(),statuses,results,coverage}, null, 2));
console.log(results.join('\n'));
return {statuses,results,coverage};
}
if(require.main===module)sync();
module.exports={sync};
