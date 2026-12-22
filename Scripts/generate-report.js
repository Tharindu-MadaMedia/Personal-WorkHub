'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto'), csv=require('./csv'), {validDate}=require('./backlog');
const root=path.resolve(__dirname,'..'), data=process.env.MADA_PROJECT_HUB_DATA||path.join(root,'Data'), output=process.env.MADA_PROJECT_HUB_OUTPUT||path.join(root,'output');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function parseArgs(args) {
  const o={}; for(let i=0;i<args.length;i++){ if(!args[i].startsWith('--')||!args[i+1]||args[i+1].startsWith('--')) throw Error('Options require values'); o[args[i].slice(2)]=args[++i]; }
  const allowed=['type','solution','application','from','to','title','summary']; for(const k of Object.keys(o)) if(!allowed.includes(k)) throw Error(`Unknown option --${k}`);
  if(o.type&&!['overall','achievements','monthly','quarterly','annual','application','pipeline','technical','email'].includes(o.type)) throw Error('Invalid report type');
  if(o.type==='application'&&!o.application) throw Error('Application report requires --application');
  for(const key of ['from','to']) if(o[key]&&!validDate(o[key])) throw Error(`Invalid --${key} date`);
  if(o.from&&o.to&&o.from>o.to) throw Error('From date must precede to date');
  return o;
}
function generate(o={}) {
  fs.mkdirSync(output,{recursive:true});
  const functions=csv.read(path.join(data,'BusinessFunctions.csv'));
  const builds=csv.read(path.join(data,'BuildHistory.csv'));
  const backlog=csv.read(path.join(data,'Backlog.csv'));
  const projects=csv.read(path.join(data,'Projects.csv'));
  const testingFile=path.join(data,'TestCoverage.csv'), testingRows=fs.existsSync(testingFile)?csv.read(testingFile):[];
  const project=projects.find(p=>p.ProjectID===o.solution||p.Solution===o.solution);
  if(o.solution&&!project) throw Error('Unknown project or solution');
  const solution=project?.Solution||o.solution;
  const matches=x=>(!solution||x.Solution===solution)&&(!o.application||x.Application===o.application);
  const period=d=>!!d&&(!o.from||d>=o.from)&&(!o.to||d<=o.to);
  const type=o.type||'overall';
  const shared=project&&projects.filter(p=>p.Solution===solution).length>1&&!o.application;
  const relevant=shared?[]:functions.filter(matches), achievements=relevant.filter(x=>x.BusinessDescription&&period(x.CompletedDate));
  const items=achievements.map(x=>`<li><strong>${esc(x.MainFunction)}</strong>${x.SubFunction?' / '+esc(x.SubFunction):''} — ${esc(x.BusinessDescription)}${x.BusinessBenefit?' <em>'+esc(x.BusinessBenefit)+'</em>':''} (${esc(x.CompletedDate)})</li>`).join('');
  const production=relevant.filter(x=>x.BusinessDescription&&period(x.ProductionDate)).map(x=>`<li>${esc(x.BusinessDescription)} (${esc(x.ProductionDate)}${x.PRODDeploymentDateBasis==='Package Build Date'?' — assumed from package build date':x.PRODDeploymentDateBasis==='Actual'?' — confirmed':' — date basis unknown'})</li>`).join('');
  const pipeline=relevant.filter(x=>x.BusinessDescription&&['In Progress','Awaiting Review','Planned','Backlog','Blocked','On Hold'].includes(x.Status)).map(x=>`<li>${esc(x.BusinessDescription)} — ${esc(x.Status)}</li>`).join('');
  const unknown=relevant.filter(x=>x.BusinessDescription&&x.Status==='Completed'&&!x.CompletedDate).map(x=>`<li>${esc(x.BusinessDescription)}</li>`).join('');
  const generated=new Date().toISOString().slice(0,10), titles={overall:'Business delivery report',achievements:'Completed achievements',monthly:'Monthly achievements',quarterly:'Quarterly achievements',annual:'Annual achievements',application:'Application report',pipeline:'Current development pipeline',technical:'Private technical report',email:'Management email summary'}, title=o.title||titles[type];
  const coverage='Business inventory coverage is incomplete or pending onboarding. This report is not comprehensive. Dates and deployments not supported by source records are omitted.';
  const css='body{font-family:Arial,sans-serif;color:#23313d;max-width:1000px;margin:2em auto;padding:0 1em;line-height:1.5}header{background:#005a70;color:white;padding:1em}h2{color:#005a70}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:.5em;text-align:left}@media print{body{margin:0}}';
  const wrap=(name,body)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(name)}</title><style>${css}</style></head><body><header><h1>MADA · ${esc(name)}</h1></header><p>Period: ${esc(o.from||'Unspecified')} to ${esc(o.to||'Unspecified')} · Generated ${generated}</p>${body}</body></html>`;
  const achievementSection=`<h2>Completed achievements</h2>${items?'<ul>'+items+'</ul>':'<p>No verified dated achievements are available for this selection.</p>'}<h2>Production achievements</h2>${production?'<ul>'+production+'</ul>':'<p>No verified production dates are available for this selection.</p>'}${unknown?'<h2>Completed, date unknown</h2><ul>'+unknown+'</ul>':''}`;
  const pipelineSection=`<h2>Current development and planned work</h2>${pipeline?'<ul>'+pipeline+'</ul>':'<p>No business-facing pipeline is available for this selection.</p>'}<p>Planning status does not establish owner approval.</p>`;
  const management=`<p><strong>${esc(coverage)}</strong></p>${shared?'<p>This project shares a repository; select an application to avoid attributing other applications’ capabilities.</p>':''}${o.summary?'<h2>Executive summary</h2><p>'+esc(o.summary)+'</p>':''}${type==='pipeline'?'':achievementSection}${['achievements','monthly','quarterly','annual'].includes(type)?'':pipelineSection}`;
  fs.writeFileSync(path.join(output,'ManagementReport.html'),wrap(title,management));
  const fragment=`<div class="mada-report"><h1>${esc(title)}</h1><p>Period: ${esc(o.from||'Unspecified')} to ${esc(o.to||'Unspecified')} · Generated ${generated}</p>${management}</div>`;
  fs.writeFileSync(path.join(output,'ManagementFragment.html'),fragment);
  fs.writeFileSync(path.join(output,'ManagementFragment.json'),JSON.stringify({kind:type==='technical'?'technical':'management',title,type:'Business delivery',periodFrom:o.from||'',periodTo:o.to||'',sha256:crypto.createHash('sha256').update(fragment,'utf8').digest('hex')},null,2));
  const selected=builds.filter(x=>!solution||x.Solution===solution);
  const technical=`<p>Private technical report. Manifest deployment states may have been superseded; verify source evidence.</p><h2>Backlog</h2><p>${backlog.filter(x=>!project||x.Solution===project.ProjectID).length} local items, including unverified historical imports.</p><h2>Build history</h2>${selected.length?`<table><tr><th>Solution / environment</th><th>Version / date</th><th>Package / source</th><th>Changes / validation</th><th>Deployment</th></tr>${selected.map(b=>`<tr><td>${esc(b.Solution)} ${esc(b.Environment)}</td><td>${esc(b.Version)} ${esc(b.BuildDate)}</td><td>${esc(b.PackageName)}<br>${esc(b.PackagePath)}<br>${esc(b.GitCommit)}<br>Common ${esc(b.CommonVersion)}</td><td>${esc(b.ChangesIncluded)} ${esc(b.IncludedBacklogIDs)} ${esc(b.Remarks)}</td><td>${esc(b.DeploymentStatus)} ${esc(b.DeploymentDate)}</td></tr>`).join('')}</table>`:'<p>No verified build records consolidated.</p>'}`;
  const selectedTests=testingRows.filter(r=>(!solution||r.Solution===solution)&&(!o.application||r.Application===o.application));
  const testSection=`<h2>Testing information</h2><p>Rows are separate scopes; do not add feature or application rows to solution summaries. Blank values are unknown.</p>${selectedTests.length?`<table><tr><th>Solution / application / feature</th><th>Test type</th><th>Built / executed / passed / failed / skipped</th><th>Last test / build / evidence</th></tr>${selectedTests.map(r=>`<tr><td>${esc(r.Solution)} / ${esc(r.Application)} / ${esc(r.FeatureID)}</td><td>${esc(r.TestType)}</td><td>${['TestCasesBuilt','TestCasesExecuted','TestCasesPassed','TestCasesFailed','TestCasesSkipped'].map(k=>esc(r[k]||'Unknown')).join(' / ')}</td><td>${esc(r.LastTestDate)} / ${esc(r.TestedBuildVersion)} / ${esc(r.EvidenceReference)}</td></tr>`).join('')}</table>`:'<p>Testing information not available.</p>'}`;
  fs.writeFileSync(path.join(output,'TechnicalReport.html'),wrap('Private technical report',technical+testSection));
  fs.writeFileSync(path.join(output,'EmailReport.html'),`<!doctype html><html><body><table role="presentation" style="font-family:Arial,sans-serif;width:100%;max-width:700px"><tr><td style="background:#005a70;color:white;padding:16px"><h1>MADA</h1></td></tr><tr><td style="padding:16px"><p>${esc(coverage)}</p><p>Period: ${esc(o.from||'Unspecified')} to ${esc(o.to||'Unspecified')}</p>${type==='pipeline'?'':achievementSection}${['achievements','monthly','quarterly','annual'].includes(type)?'':pipelineSection}<p>Generated ${generated}</p></td></tr></table></body></html>`);
  console.log('Generated local management, technical and email HTML in output/.');
}
if(require.main===module){try{generate(parseArgs(process.argv.slice(2)));}catch(e){console.error('Error: '+e.message);process.exitCode=1;}}
module.exports={generate,esc,parseArgs};
