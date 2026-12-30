'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {create,ids}=require('../Scripts/deployment-backlog-report');
test('deployment reports use full scoped IDs and separate production from development-only',()=>{
  const backlog=['A-BL-00001','A-BL-00002','A-BL-00003'].map(BacklogID=>({BacklogID,Solution:'S',Application:'A'}));
  const build=(Environment,Version,DeploymentStatus,IncludedBacklogIDs,Solution='S')=>({Solution,Environment,Version,DeploymentStatus,IncludedBacklogIDs});
  const builds=[build('DEV','1','Deployed','A-BL-00001, A-BL-00002'),build('PROD','2','Deployed','A-BL-00001'),build('PROD','3','Pending','A-BL-00002'),build('DEV','4','Deployed','BL-00003'),build('PROD','5','Deployed','A-BL-00003','Other')];
  const result=create(backlog,builds,[{solution:'S',id:'A'}],[]);
  assert.deepEqual(result.production.map(r=>[r.item.BacklogID,r.dev,r.prod]),[['A-BL-00001','1','2']]);
  assert.deepEqual(result.development.map(r=>[r.item.BacklogID,r.dev,r.prod]),[['A-BL-00002','1','3']]);
  assert.equal(result.unlinkedBuilds,1);assert.deepEqual(ids('A-BL-00001, BL-00002'),['A-BL-00001']);
});
