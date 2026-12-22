'use strict';
const csv=require('./csv'), {validDate}=require('./backlog');
const legacyFields='Solution,Application,FeatureID,ParentFeatureID,Level,MainFunction,SubFunction,BusinessDescription,BusinessBenefit,Status,CompletedDate,DeploymentStatus,ProductionDate,TargetDate,DisplayOrder,EvidenceReference'.split(',');
const fields=[...legacyFields,...'DEVBuildVersion,DEVBuildDate,DEVDeploymentDate,DEVDeploymentDateBasis,PRODBuildVersion,PRODBuildDate,PRODDeploymentDateBasis'.split(',')];
function validate(raw,solution){
  const rows=csv.parse(raw), headerText=raw.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0];
  const parseHeader=cols=>{try{return Object.keys(csv.parse(headerText+'\n'+cols.map(()=> 'x').join(','))[0]||{}).join(',')===cols.join(',');}catch{return false;}};
  const legacy=parseHeader(legacyFields); if(!legacy&&!parseHeader(fields)) throw Error('Inventory columns do not match the 16- or 23-column contract');
  const ids=new Map(), levels={'main':1,'main function':1,'sub':2,'sub-function':2,'sub function':2,'detail':3,'detailed capability':3,'capability':3,'1':1,'2':2,'3':3};
  const statuses=['Planned','In Progress','Awaiting Review','Completed','Blocked','On Hold','Cancelled','Unknown'];
  for(const r of rows){
    if(r.Solution!==solution||!r.Application||!r.FeatureID||ids.has(r.FeatureID)) throw Error('Invalid solution, application or duplicate/missing FeatureID');
    if(!levels[r.Level.toLowerCase().trim()]) throw Error(`Invalid hierarchy level for ${r.FeatureID}`);
    if(!statuses.includes(r.Status)) throw Error(`Invalid status for ${r.FeatureID}`);
    if(r.DeploymentStatus&&!['Production','DEV','Not Deployed','Unknown','Not Applicable'].includes(r.DeploymentStatus)) throw Error(`Invalid deployment status for ${r.FeatureID}`);
    for(const k of ['CompletedDate','ProductionDate','TargetDate','DEVBuildDate','DEVDeploymentDate','PRODBuildDate']) if(r[k]&&!validDate(r[k])) throw Error(`Invalid ${k} for ${r.FeatureID}`);
    for(const k of ['DEVDeploymentDateBasis','PRODDeploymentDateBasis']) if(r[k]&&!['Actual','Package Build Date','Unknown','Not Applicable'].includes(r[k])) throw Error(`Invalid ${k} for ${r.FeatureID}`);
    if(r.DEVDeploymentDateBasis==='Package Build Date'&&(!r.DEVDeploymentDate||r.DEVDeploymentDate!==r.DEVBuildDate)) throw Error(`Inconsistent assumed DEV deployment date for ${r.FeatureID}`);
    if(r.PRODDeploymentDateBasis==='Package Build Date'&&(!r.ProductionDate||r.ProductionDate!==r.PRODBuildDate)) throw Error(`Inconsistent assumed PROD deployment date for ${r.FeatureID}`);
    if(r.DeploymentStatus==='Not Deployed'&&(r.ProductionDate||r.DEVDeploymentDate)) throw Error(`Deployment date conflicts with Not Deployed for ${r.FeatureID}`);
    ids.set(r.FeatureID,r);
  }
  for(const r of rows){
    const level=levels[r.Level.toLowerCase().trim()], parent=ids.get(r.ParentFeatureID);
    if(level===1&&r.ParentFeatureID) throw Error(`Top-level feature ${r.FeatureID} has a parent`);
    if(level>1&&(!parent||parent.Application!==r.Application||levels[parent.Level.toLowerCase().trim()]!==level-1)) throw Error(`Invalid parent for ${r.FeatureID}`);
  }
  return rows.map(r=>Object.fromEntries(fields.map(f=>[f,r[f]||''])));
}
module.exports={fields,legacyFields,validate};
