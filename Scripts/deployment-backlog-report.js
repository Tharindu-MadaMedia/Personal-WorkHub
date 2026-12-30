'use strict';
const ids=value=>[...new Set(String(value||'').toUpperCase().match(/\b[A-Z0-9]+-BL-\d{5,}\b/g)||[])];
const deployed=b=>{const s=String(b.DeploymentStatus||'').trim().toLowerCase();return s==='deployed'||(b.Environment==='PROD'&&['production','prod'].includes(s))||(b.Environment==='DEV'&&['dev','development'].includes(s));};
function create(backlog,builds,apps,projects){
  const solution=r=>projects.find(p=>p.ProjectID===r.Solution)?.Solution||r.Solution;
  const selected=backlog.filter(r=>r.BacklogID&&apps.some(a=>a.solution===solution(r)&&a.id===r.Application));
  const relevant=builds.filter(b=>apps.some(a=>a.solution===b.Solution)&&['DEV','PROD'].includes(b.Environment));
  const rows=selected.map(item=>{
    const linked=relevant.filter(b=>b.Solution===solution(item)&&ids(b.IncludedBacklogIDs).includes(item.BacklogID.toUpperCase()));
    const versions=env=>[...new Set(linked.filter(b=>b.Environment===env&&b.Version).map(b=>b.Version))].join(', ')||'Not recorded';
    return {item,dev:versions('DEV'),prod:versions('PROD'),prodDeployed:linked.some(b=>b.Environment==='PROD'&&deployed(b)),devDeployed:linked.some(b=>b.Environment==='DEV'&&deployed(b))};
  });
  return {production:rows.filter(r=>r.prodDeployed),development:rows.filter(r=>r.devDeployed&&!r.prodDeployed),unlinkedBuilds:relevant.filter(b=>deployed(b)&&!ids(b.IncludedBacklogIDs).length).length};
}
module.exports={create,ids};
