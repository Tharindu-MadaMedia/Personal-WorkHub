'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), os=require('node:os'), cp=require('node:child_process');
const csv=require('../Scripts/csv'), inv=require('../Scripts/inventory'), backlog=require('../Scripts/application-backlog'), builds=require('../Scripts/build-history'), testing=require('../Scripts/test-coverage');
test('testing and functionality pages render source summaries and feature details',async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'hub-ui-')),repo=path.join(root,'repo'),data=path.join(root,'data'),port=20000+Math.floor(Math.random()*20000);
  fs.mkdirSync(repo);fs.mkdirSync(data);fs.mkdirSync(path.join(repo,'reports','management'),{recursive:true});
  csv.write(path.join(data,'Projects.csv'),['ProjectID','Solution','Enabled','RepositoryPath'],[{ProjectID:'A',Solution:'S',Enabled:'true',RepositoryPath:repo}]);
  csv.write(path.join(data,'Backlog.csv'),backlog.fields,[]);csv.write(path.join(data,'BuildHistory.csv'),builds.fields,[]);
  csv.write(path.join(repo,'reports','management','S_BusinessFunctionalityInventory.csv'),inv.fields,[{Solution:'S',Application:'App',FeatureID:'FEAT-1',Level:'1',Status:'Completed'}]);
  csv.write(path.join(repo,'TEST_COVERAGE.csv'),testing.fields,[{Solution:'S',TestType:'All',TestCasesBuilt:'0',EvidenceReference:'summary-evidence'},{Solution:'S',Application:'App',FeatureID:'FEAT-1',TestType:'Unit',TestCasesBuilt:'2',EvidenceReference:'feature-evidence'}]);
  const child=cp.spawn(process.execPath,[path.resolve(__dirname,'../server.js')],{env:{...process.env,MADA_PROJECT_HUB_DATA:data,MADA_PROJECT_HUB_OUTPUT:path.join(root,'output'),MADA_HUB_PORT:String(port)},stdio:['ignore','pipe','pipe']});
  try{
    await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server startup timeout')),10000);child.stdout.on('data',()=>{clearTimeout(timer);resolve();});child.on('error',reject);child.on('exit',code=>{clearTimeout(timer);reject(Error(`Server exited ${code}`));});});
    const overview=await fetch(`http://127.0.0.1:${port}/testing`);assert.equal(overview.status,200);const body=await overview.text();assert.match(body,/FEAT-1/);assert.match(body,/Unknown/);assert.match(body,/>0</);
    const register=await fetch(`http://127.0.0.1:${port}/achievements?testing=1`);assert.equal(register.status,200);assert.match(await register.text(),/Testing details by functionality/);
    const architecture=await fetch(`http://127.0.0.1:${port}/architecture`);assert.equal(architecture.status,200);const architectureHtml=await architecture.text();assert.match(architectureHtml,/<svg/);assert.match(architectureHtml,/PENDING VALIDATION/);assert.match(architectureHtml,/Architecture View/);assert.doesNotMatch(architectureHtml,/Available local data/);
    const live=await fetch(`http://127.0.0.1:${port}/architecture?mode=live`);assert.equal(live.status,200);const liveHtml=await live.text();assert.match(liveHtml,/Available local data/);assert.match(liveHtml,/<strong>1<\/strong><span>Registered projects/);assert.match(liveHtml,/Pending onboarding/);
    const presentation=await fetch(`http://127.0.0.1:${port}/architecture?mode=live&presentation=1`);assert.equal(presentation.status,200);const presentationHtml=await presentation.text();assert.match(presentationHtml,/<body class="mada-app presentation">/);assert.match(presentationHtml,/Exit presentation view/);assert.match(presentationHtml,/Available local data/);
    const reports=await fetch(`http://127.0.0.1:${port}/reports`);const reportPage=await reports.text();assert.match(reportPage,/Include Charts/);const token=reportPage.match(/name="token" value="([a-f0-9]+)"/)[1];
    const generated=await fetch(`http://127.0.0.1:${port}/generate`,{method:'POST',headers:{Origin:`http://127.0.0.1:${port}`,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token,type:'overall',application:'S|App',detail:'detailed'}),redirect:'manual'});assert.equal(generated.status,303);assert.doesNotMatch(fs.readFileSync(path.join(root,'output','ManagementReport.html'),'utf8'),/<svg/);
  }finally{child.kill();await new Promise(resolve=>{if(child.exitCode!==null)resolve();else child.once('exit',resolve);});fs.rmSync(root,{recursive:true,force:true});}
});
