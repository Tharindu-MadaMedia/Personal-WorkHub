'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const fields='BuildID,Solution,Environment,Version,BuildDate,PackageName,PackagePath,GitCommit,BuildStatus,IncludedBacklogIDs,ChangesIncluded,CommonVersion,DeploymentStatus,DeploymentDate,Remarks'.split(',');
function within(base, file) {
  const root=fs.realpathSync(base), actual=fs.realpathSync(file);
  if (!actual.toLowerCase().startsWith((root+path.sep).toLowerCase())) throw new Error('Source outside repository');
  return actual;
}
function scan(base, solution) {
  const rows=[], warnings=[];
  function add(relative, m, environment) {
    const version=environment==='PROD'?m.productionVersion:m.developmentVersion;
    if (!version || typeof version!=='string') { warnings.push(`${relative}: missing version`); return; }
    const id=crypto.createHash('sha256').update(solution+'\0'+relative.replace(/\\/g,'/')).digest('hex').slice(0,16);
    const rawDate=m.buildDateUtc||m.builtUtc||m.finalizedUtc||'';
    const buildDate=/^\d{4}-\d\d-\d\dT/.test(rawDate)?rawDate.slice(0,10):'';
    let packagePath='';
    if (typeof m.artifactLocation==='string') {
      const candidate=path.resolve(base,m.artifactLocation);
      if (candidate.toLowerCase().startsWith((path.resolve(base)+path.sep).toLowerCase())) packagePath=candidate;
    }
    const validation=Array.isArray(m.validation)?m.validation.join('; '):m.validation||'';
    let notes=''; const notesFile=path.join(base,path.dirname(relative),'ReleaseNotes.md');
    if(fs.existsSync(notesFile)) { try {notes=fs.readFileSync(within(base,notesFile),'utf8');} catch(e){warnings.push(`${relative}: release notes unavailable: ${e.message}`);} }
    const changes=(typeof m.changesIncluded==='string'?m.changesIncluded:'') || notes.slice(0,12000);
    const ids=[...new Set((changes.match(/\b(?:[A-Z0-9]+-)?BL-\d{5,}\b/g)||[]))].join(', ');
    rows.push({BuildID:'BUILD-'+id,Solution:solution,Environment:environment,Version:version,BuildDate:buildDate,PackageName:m.packageFileName||'',PackagePath:packagePath,GitCommit:m.gitCommitHash||'',BuildStatus:m.buildStatus||'Unknown',IncludedBacklogIDs:ids,ChangesIncluded:changes,CommonVersion:m.commonPackageVersion||'',DeploymentStatus:m.deploymentStatus||'Unknown',DeploymentDate:m.deploymentDate||'',Remarks:`Source: ${relative}. ${validation} ${m.gitWorkingTree||m.sourceState||m.source||''} Deployment status is from this manifest and may be superseded by later evidence.`.trim()});
  }
  for (const [folder,environment] of [['development','DEV'],['production','PROD']]) {
    const parent=path.join(base,'releases',folder);
    if (!fs.existsSync(parent)) continue;
    try {
      within(base,parent);
      for (const entry of fs.readdirSync(parent,{withFileTypes:true})) {
        if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
        for (const name of ['build-manifest.json','release-manifest.json']) {
          const rel=path.join('releases',folder,entry.name,name), file=path.join(base,rel);
          if (!fs.existsSync(file)) continue;
          try { add(rel,JSON.parse(fs.readFileSync(within(base,file),'utf8')),environment); }
          catch(e) {warnings.push(`${rel}: ${e.message}`);}
        }
      }
    } catch(e) {warnings.push(`${folder}: ${e.message}`);}
  }
  if (solution==='MADA_Common') {
    for (const e of fs.readdirSync(base,{withFileTypes:true})) {
      const match=/^mada-common-(\d+\.\d+\.\d+(?:-[\w.]+)?)\.tgz$/.exec(e.name);
      if (!match || !e.isFile() || e.isSymbolicLink()) continue;
      rows.push({BuildID:'BUILD-'+crypto.createHash('sha256').update(solution+'\0'+e.name).digest('hex').slice(0,16),Solution:solution,Environment:'PACKAGE',Version:match[1],BuildDate:'',PackageName:e.name,PackagePath:within(base,path.join(base,e.name)),BuildStatus:'Unknown',DeploymentStatus:'Unknown',Remarks:'Package archive exists; build date, contents and deployment are not established by filename.'});
    }
  }
  return {rows,warnings};
}
module.exports={scan,fields};
