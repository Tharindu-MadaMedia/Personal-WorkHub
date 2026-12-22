'use strict';
const fs = require('node:fs');
const path = require('node:path');
const csv = require('./csv');
const data = process.env.MADA_PROJECT_HUB_DATA || path.join(__dirname, '..', 'Data');
const file = path.join(data, 'Backlog.csv');
const headers = 'ID,Solution,Application,Title,Description,Priority,Status,CreatedDate,StartDate,CompletedDate,ClosedDate,TargetDate,Remarks'.split(',');
const priorities = ['Low','Normal','High','Critical'];
const active = ['Backlog','In Progress','Awaiting Review','Blocked','On Hold'];
const transitions = { start: [['Backlog','Blocked','On Hold'],'In Progress'], complete: [['In Progress'],'Awaiting Review'], close: [['Awaiting Review'],'Closed'], block: [['Backlog','In Progress','Awaiting Review','On Hold'],'Blocked'], hold: [['Backlog','In Progress','Awaiting Review','Blocked'],'On Hold'], reopen: [['Closed','Cancelled'],'Backlog'], cancel: [active,'Cancelled'] };
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function withLock(fn) {
  const lock = file + '.lock'; let fd;
  try { fd = fs.openSync(lock, 'wx'); }
  catch (e) { if (e.code === 'EEXIST') throw new Error('Backlog is locked; verify no other operation is running before removing a stale lock.'); throw e; }
  try { return fn(); } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}
function options(args) {
  const out = {}; for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) throw new Error(`Unexpected argument: ${args[i]}`);
    const k = args[i].slice(2); out[k] = args[i+1] && !args[i+1].startsWith('--') ? args[++i] : true;
  } return out;
}
function run(command, args) {
  const o = options(args);
  if (command === 'list' || command === 'find') {
    let rows = csv.read(file);
    for (const [key, field] of [['solution','Solution'],['application','Application'],['status','Status'],['id','BacklogID']]) if (o[key]) rows = rows.filter(r => String(r[field]||r.ID||'').toLowerCase() === String(o[key]).toLowerCase());
    if (o.query) rows = rows.filter(r => (r.Title + ' ' + r.Description).toLowerCase().includes(String(o.query).toLowerCase()));
    console.log(JSON.stringify(rows, null, 2)); return;
  }
  if (fs.realpathSync(data).toLowerCase() === fs.realpathSync(path.join(__dirname,'..','Data')).toLowerCase()) throw new Error('The consolidated backlog is read-only. Maintain BACKLOG.csv in the owning solution.');
  withLock(() => {
    const rows = csv.read(file); const ids = rows.map(r => r.ID);
    if (new Set(ids).size !== ids.length || ids.some(id => !/^BL-\d{5,}$/.test(id))) throw new Error('Invalid or duplicate existing IDs; repair before editing.');
    if (command === 'add') {
      if (!o.solution || !o.title) throw new Error('add requires --solution and --title');
      const project = csv.read(path.join(data, 'Projects.csv')).find(p => p.ProjectID.toLowerCase() === String(o.solution).toLowerCase());
      if (!project) throw new Error('Unknown project ID');
      const priority = o.priority || 'Normal'; if (!priorities.includes(priority)) throw new Error('Invalid priority');
      if (rows.some(r => r.Solution === project.ProjectID && r.Title.trim().toLowerCase() === String(o.title).trim().toLowerCase())) throw new Error('Potential duplicate title for this solution; review existing item first.');
      const max = Math.max(0,...ids.map(id => Number(id.slice(3))));
      const item = {ID:`BL-${String(max+1).padStart(5,'0')}`,Solution:project.ProjectID,Application:o.application || '',Title:o.title,Description:o.description || '',Priority:priority,Status:'Backlog',CreatedDate:today(),TargetDate:o.target || '',Remarks:o.remarks || ''};
      if (item.TargetDate && !validDate(item.TargetDate)) throw new Error('Target date must be a valid YYYY-MM-DD date');
      rows.push(item); csv.write(file, headers, rows); console.log(`Added ${item.ID}`); return;
    }
    if (!o.id || !/^BL-\d{5,}$/.test(o.id)) throw new Error('Provide a valid --id');
    const item = rows.find(r => r.ID === o.id); if (!item) throw new Error('Item not found');
    if (command === 'update') {
      if (!o.title && !o.description && !o.remarks && !o.target) throw new Error('Specify --title, --description, --remarks or --target');
      if (o.title) item.Title = o.title; if (o.description) item.Description = o.description; if (o.remarks) item.Remarks = o.remarks;
      if (o.target) { if (!validDate(o.target)) throw new Error('Invalid target date'); item.TargetDate = o.target; }
    } else if (command === 'priority') {
      if (!priorities.includes(o.value)) throw new Error('Provide --value Low, Normal, High or Critical'); item.Priority = o.value;
    } else {
      const transition = transitions[command]; if (!transition || !transition[0].includes(item.Status)) throw new Error(`Invalid transition ${item.Status} -> ${command}`);
      if (['start','complete','close'].includes(command) && o.approved !== true) throw new Error(`${command} requires explicit owner approval: --approved`);
      if (command === 'close' && !o.remarks) throw new Error('close requires --remarks documenting owner approval');
      if (command === 'reopen') { item.Remarks = [item.Remarks, `Reopened ${today()}; previous status ${item.Status}, closed ${item.ClosedDate || 'unknown'}, completed ${item.CompletedDate || 'unknown'}.`].filter(Boolean).join(' '); item.ClosedDate = ''; item.CompletedDate = ''; item.StartDate = ''; }
      item.Status = transition[1];
      if (command === 'start' && !item.StartDate) item.StartDate = today();
      if (command === 'complete') item.CompletedDate = today();
      if (command === 'close') item.ClosedDate = today();
      if (o.remarks) item.Remarks = [item.Remarks, o.remarks].filter(Boolean).join(' ');
    }
    csv.write(file, headers, rows); console.log(`Updated ${item.ID}: ${item.Status}`);
  });
}
function validDate(s) { if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d = new Date(s+'T00:00:00Z'); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0,10) === s; }
if (require.main === module) { try { run(process.argv[2],process.argv.slice(3)); } catch(e) { console.error(`Error: ${e.message}`); process.exitCode = 1; } }
module.exports = { run, validDate, transitions };
