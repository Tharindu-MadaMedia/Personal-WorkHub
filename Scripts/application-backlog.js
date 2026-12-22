'use strict';
const csv=require('./csv'), {validDate}=require('./backlog');
const fields='BacklogID,Solution,Application,Title,Description,Priority,Status,CreatedDate,StartDate,CompletedDate,ClosedDate,TargetDate,Remarks'.split(',');
function validate(raw,projects,solution){
  const header=raw.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0];
  let parsed; try {parsed=csv.parse(header+'\n'+fields.map(()=>'x').join(','));}catch{throw Error('Invalid backlog columns');}
  if(Object.keys(parsed[0]||{}).join(',')!==fields.join(','))throw Error('Backlog columns do not match contract');
  const rows=csv.parse(raw), ids=new Set(), keys=new Set(projects.map(p=>p.ProjectID));
  for(const row of rows){
    const match=/^([A-Z0-9]+)-BL-\d{5,}$/.exec(row.BacklogID);
    if(!match||!keys.has(match[1])||ids.has(row.BacklogID))throw Error(`Invalid or duplicate backlog ID ${row.BacklogID}`);
    if(row.Solution!==solution&&row.Solution!==match[1])throw Error(`Invalid solution for ${row.BacklogID}`);
    if(!row.Title||!['Low','Normal','High','Critical'].includes(row.Priority)||!['Backlog','In Progress','Awaiting Review','Blocked','On Hold','Closed','Cancelled'].includes(row.Status))throw Error(`Invalid backlog item ${row.BacklogID}`);
    for(const f of ['CreatedDate','StartDate','CompletedDate','ClosedDate','TargetDate'])if(row[f]&&!validDate(row[f]))throw Error(`Invalid ${f} for ${row.BacklogID}`);
    ids.add(row.BacklogID);
  } return rows;
}
module.exports={fields,validate};
