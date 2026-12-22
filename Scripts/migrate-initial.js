'use strict';
// One-time import of historical seed files; never overwrites a dataset.
const fs = require('node:fs');
const path = require('node:path');
const csv = require('./csv');
const root = path.resolve(__dirname, '..');
const data = path.join(root, 'Data');
const targets = ['Projects.csv', 'Backlog.csv', 'BusinessFunctions.csv', 'BuildHistory.csv'];
for (const name of targets) if (fs.existsSync(path.join(data, name))) throw new Error(`${name} exists; migration stopped without overwriting`);
const registry = JSON.parse(fs.readFileSync(path.join(root, 'Config', 'ProjectRegistry.json'), 'utf8'));
const originalProjects = csv.read(path.join(data, 'PersonalWorkHub_Projects_InitialData.csv'));
const tasks = csv.read(path.join(data, 'PersonalWorkHub_ProjectTasks_InitialBacklog.csv'));
const projectHeaders = ['ProjectID','Solution','DisplayName','RepositoryPath','Enabled','Description','Source'];
const projects = originalProjects.map(p => {
  const r = registry.projects.find(x => x.projectKey === p.ProjectKey);
  return { ProjectID:p.ProjectKey, Solution:r?.repository || p.ProjectKey, DisplayName:p.Title, RepositoryPath:r?.repositoryPath || '', Enabled:String(!!r?.enabled), Description:p.Description, Source:'Historical initial import snapshot' };
});
const backlogHeaders = ['ID','Solution','Application','Title','Description','Priority','Status','CreatedDate','StartDate','CompletedDate','ClosedDate','TargetDate','Remarks'];
const backlog = tasks.map((t, i) => ({ID:`BL-${String(i+1).padStart(5,'0')}`,Solution:t.ProjectKey,Application:'',Title:t.Title,Description:t.Description,Priority:t.Priority || 'Normal',Status:t.Status,CreatedDate:t.ReceivedDate,CompletedDate:t.CompletedDate,TargetDate:t.DueDate,Remarks:`Historical initial task snapshot; TaskType: ${t.TaskType}. Not verified against current SharePoint.`}));
const businessHeaders = 'Solution,Application,FeatureID,ParentFeatureID,Level,MainFunction,SubFunction,BusinessDescription,BusinessBenefit,Status,CompletedDate,DeploymentStatus,ProductionDate,TargetDate,DisplayOrder,EvidenceReference'.split(',');
const buildHeaders = 'BuildID,Solution,Environment,Version,BuildDate,PackageName,PackagePath,GitCommit,BuildStatus,IncludedBacklogIDs,ChangesIncluded,CommonVersion,DeploymentStatus,DeploymentDate,Remarks'.split(',');
csv.write(path.join(data, targets[0]), projectHeaders, projects);
csv.write(path.join(data, targets[1]), backlogHeaders, backlog);
csv.write(path.join(data, targets[2]), businessHeaders, []);
csv.write(path.join(data, targets[3]), buildHeaders, []);
console.log(`Migrated ${projects.length} project and ${backlog.length} task snapshot records. Originals remain unchanged; reconcile with current SharePoint before treating them as current.`);
