'use strict';
const key=(s,a)=>`${s}\u0000${a}`;
const level=r=>({'main':1,'main function':1,'sub':2,'sub-function':2,'sub function':2,'detail':3,'detailed capability':3,'capability':3}[String(r.Level||'').toLowerCase().trim()]||Number(r.Level)||0);
const norm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const sensitive=s=>/(?:\b(?:git|commit|sha-?256|sppkg|debug|stack trace|package version|unit test|typescript|power\s*shell|api endpoint|schema|npm|build pipeline|catalog|configuration error)\b|[a-z]:\\|(?:\d+\.){2,}\d+)/i.test(String(s||''));
function create(input,o={}) {
  const {functions,backlog,projects,testing,builds}=input;
  const owningSolution=s=>projects.find(p=>p.ProjectID===s)?.Solution||s;
  const sourceApps=[...functions,...backlog,...testing].filter(r=>r.Solution&&r.Application).map(r=>({solution:owningSolution(r.Solution),id:r.Application}));
  const allApps=[...new Map(sourceApps.map(a=>[key(a.solution,a.id),a])).values()];
  const requested=o.applications||[];
  const target=projects.find(p=>p.ProjectID===o.solution||p.Solution===o.solution);
  if(o.solution&&!target)throw Error('Unknown project or solution');
  const projectOnly=target&&o.solution===target.ProjectID&&projects.filter(p=>p.Solution===target.Solution).length>1;
  if(target&&o.solution===target.ProjectID&&!allApps.some(a=>a.solution===target.Solution&&(projectOnly?a.id===target.ProjectID:true)))allApps.push({solution:target.Solution,id:target.ProjectID});
  const eligible=allApps.filter(a=>(!target||a.solution===target.Solution)&&(!projectOnly||a.id===target.ProjectID));
  const apps=eligible.filter(a=>!requested.length||requested.some(x=>x===a.id||x===key(a.solution,a.id)||x===`${a.solution}|${a.id}`));
  if(requested.length&&requested.some(x=>!apps.some(a=>x===a.id||x===key(a.solution,a.id)||x===`${a.solution}|${a.id}`)))throw Error('Unknown or unavailable application selection');
  const selected=new Set(apps.map(a=>key(a.solution,a.id)));
  const chosen=functions.filter(r=>selected.has(key(r.Solution,r.Application)));
  for(const a of apps){const matches=projects.filter(p=>p.ProjectID===a.id&&p.Solution===a.solution);a.name=matches[0]?.DisplayName||a.id;}
  const children=new Map(); for(const r of chosen)if(r.ParentFeatureID){const k=key(key(r.Solution,r.Application),r.ParentFeatureID);if(!children.has(k))children.set(k,[]);children.get(k).push(r);}
  const hasChildren=r=>children.has(key(key(r.Solution,r.Application),r.FeatureID));
  const capabilities=chosen.filter(r=>r.FeatureID&&!hasChildren(r));
  const mains=chosen.filter(r=>level(r)===1&&!r.ParentFeatureID);
  const allowedStatus=['In Progress','Awaiting Review','Blocked','On Hold','Backlog'];
  const active=backlog.filter(r=>selected.has(key(owningSolution(r.Solution),r.Application))&&allowedStatus.includes(r.Status)).map(r=>({...r,Solution:owningSolution(r.Solution)}));
  const order=r=>Number.isFinite(Number(r.DisplayOrder))&&r.DisplayOrder!==''?Number(r.DisplayOrder):Number.MAX_SAFE_INTEGER;
  const compare=(a,b)=>order(a)-order(b)||String(a.FeatureID).localeCompare(String(b.FeatureID));
  const grouped=apps.map(a=>({app:a,roots:mains.filter(r=>r.Solution===a.solution&&r.Application===a.id).sort(compare)}));
  function descendants(r){return (children.get(key(key(r.Solution,r.Application),r.FeatureID))||[]).sort(compare);}
  const selectedTests=testing.filter(t=>apps.some(a=>a.solution===t.Solution&&(t.Application===a.id||!t.Application)));
  const summaries=[]; for(const sol of new Set(apps.map(a=>a.solution))){
    const all=allApps.filter(a=>a.solution===sol), selectedFor=apps.filter(a=>a.solution===sol);
    const solutionSummary=selectedTests.find(t=>t.Solution===sol&&!t.Application&&!t.FeatureID&&t.TestType==='All');
    if(solutionSummary&&all.length===selectedFor.length){summaries.push({...solutionSummary,scope:`${selectedFor.length===1?selectedFor[0].name:sol} (solution-wide)`});continue;}
    for(const a of selectedFor){const row=selectedTests.find(t=>t.Solution===sol&&t.Application===a.id&&!t.FeatureID&&t.TestType==='All');if(row)summaries.push({...row,scope:`${a.name} (application)`});}
  }
  const capabilityIds=new Set(capabilities.map(r=>key(key(r.Solution,r.Application),r.FeatureID)));
  const mapped=new Set(selectedTests.filter(t=>t.FeatureID&&capabilityIds.has(key(key(t.Solution,t.Application),t.FeatureID))).map(t=>key(key(t.Solution,t.Application),t.FeatureID)));
  const limitations=[];
  if(!apps.length)limitations.push('No selected application inventory is available.');
  if(!requested.length&&!o.solution&&Object.values(input.coverage||{}).some(c=>c.inventory!=='Available'))limitations.push('Some registered solutions have not provided a usable business inventory.');
  for(const a of apps){const c=input.coverage?.[a.solution];if(c&&c.inventory!=='Available')limitations.push(`${a.name}: business inventory is ${c.inventory}.`);if(c&&c.backlog!=='Available')limitations.push(`${a.name}: backlog information is ${c.backlog}.`);if(c&&c.testing!=='Available')limitations.push(`${a.name}: testing information is ${c.testing}.`);}
  if(capabilities.some(r=>r.Status==='Completed'&&!r.CompletedDate))limitations.push('Some completed capabilities have no verified completion date.');
  if(capabilities.some(r=>r.DeploymentStatus==='Production'&&!r.ProductionDate))limitations.push('Some production capabilities have no verified or assumed deployment date.');
  if(selectedTests.some(t=>t.FeatureID&&['TestCasesBuilt','TestCasesExecuted','TestCasesPassed','TestCasesFailed'].some(f=>t[f]==='')))limitations.push('Individual feature test counts or execution outcomes are unavailable; mappings do not prove individual success.');
  if(!summaries.length)limitations.push('Deduplicated testing totals are unavailable for this selection.');
  if(capabilities.some(r=>!r.DEVBuildVersion||!r.PRODBuildVersion))limitations.push('Historical build associations are incomplete.');
  const buildsSelected=builds.filter(b=>apps.some(a=>a.solution===b.Solution));
  return {apps,chosen,capabilities,mains,children,descendants,grouped,active,selectedTests,summaries,mapped,limitations:[...new Set(limitations)],builds:buildsSelected,sensitive,norm};
}
module.exports={create,level,norm,sensitive};
