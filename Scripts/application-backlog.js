'use strict';
const csv=require('./csv'), {validDate}=require('./backlog');
const fields='BacklogID,Solution,Application,Title,Description,Priority,Status,CreatedDate,StartDate,CompletedDate,ClosedDate,TargetDate,Remarks'.split(',');
function validate(raw,projects,solution,features=[]){
  const header=raw.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0];
  let parsed; try {parsed=csv.parse(header+'\n'+fields.map(()=>'x').join(','));}catch{throw Error('Invalid backlog columns');}
  if(Object.keys(parsed[0]||{}).join(',')!==fields.join(','))throw Error('Backlog columns do not match contract');
  const rows=csv.parse(raw), ids=new Set(), keys=new Set(projects.map(p=>p.ProjectID)), applications=new Set(features.filter(f=>f.Solution===solution).map(f=>f.Application)), errors=[];
  for(const [index,row] of rows.entries()){
    const problems=[];
    const match=/^([A-Z0-9]+)-BL-\d{5,}$/.exec(row.BacklogID);
    if(!match)problems.push('BacklogID has an invalid format');
    else if(!keys.has(match[1])&&!(applications.has(match[1])&&row.Application===match[1]))problems.push(`BacklogID prefix ${match[1]} is not a registered project or a matching application in the validated inventory`);
    if(ids.has(row.BacklogID))problems.push('BacklogID is duplicated');
    if(row.Solution!==solution&&(!match||row.Solution!==match[1]))problems.push('Solution does not match the owning repository or ID prefix');
    if(!row.Title)problems.push('Title is required');
    if(!['Low','Normal','High','Critical'].includes(row.Priority))problems.push('Priority is invalid');
    if(!['Backlog','In Progress','Awaiting Review','Blocked','On Hold','Closed','Cancelled'].includes(row.Status))problems.push('Status is invalid');
    for(const f of ['CreatedDate','StartDate','CompletedDate','ClosedDate','TargetDate'])if(row[f]&&!validDate(row[f]))problems.push(`${f} is invalid`);
    if(problems.length)errors.push(`Record ${index+2} (${row.BacklogID||'no ID'}): ${problems.join('; ')}`);
    ids.add(row.BacklogID);
  }
  if(errors.length)throw Error(errors.join(' | '));
  return rows;
}
module.exports={fields,validate};
