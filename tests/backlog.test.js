'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), os=require('node:os'), path=require('node:path'), cp=require('node:child_process');
const csv=require('../Scripts/csv');
const script=path.resolve(__dirname,'../Scripts/backlog.js');
test('independent CLI enforces approvals, preserves history, and prevents concurrent lost updates',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hub-backlog-'));
  const env={...process.env,MADA_PROJECT_HUB_DATA:dir};
  const headers='ID,Solution,Application,Title,Description,Priority,Status,CreatedDate,StartDate,CompletedDate,ClosedDate,TargetDate,Remarks'.split(',');
  csv.write(path.join(dir,'Projects.csv'),['ProjectID'],[{ProjectID:'DEMO'}]);
  csv.write(path.join(dir,'Backlog.csv'),headers,[]);
  const run=(args)=>cp.spawnSync(process.execPath,[script,...args],{env,encoding:'utf8'});
  try {
    assert.equal(run(['add','--solution','DEMO','--title','Alpha']).status,0);
    assert.notEqual(run(['add','--solution','DEMO','--title','alpha']).status,0);
    assert.notEqual(run(['start','--id','BL-00001']).status,0);
    assert.equal(run(['start','--id','BL-00001','--approved']).status,0);
    assert.notEqual(run(['close','--id','BL-00001','--approved','--remarks','owner']).status,0);
    assert.equal(run(['complete','--id','BL-00001','--approved']).status,0);
    assert.notEqual(run(['close','--id','BL-00001','--approved']).status,0);
    assert.equal(run(['close','--id','BL-00001','--approved','--remarks','Owner accepted']).status,0);
    assert.equal(run(['reopen','--id','BL-00001']).status,0);
    assert.match(csv.read(path.join(dir,'Backlog.csv'))[0].Remarks,/Owner accepted.*previous status Closed/);
    const launches=Array.from({length:12},(_,i)=>new Promise(resolve=>{
      const p=cp.spawn(process.execPath,[script,'add','--solution','DEMO','--title',`Concurrent ${i}`],{env});
      p.on('exit',code=>resolve(code));
    }));
    const outcomes=await Promise.all(launches), rows=csv.read(path.join(dir,'Backlog.csv'));
    assert.equal(rows.length,1+outcomes.filter(x=>x===0).length);
    assert.equal(new Set(rows.map(x=>x.ID)).size,rows.length);
    assert.ok(outcomes.every(x=>x===0||x===1));
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
