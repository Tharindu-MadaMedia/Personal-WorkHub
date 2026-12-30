'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const palette=['#21856b','#e2a944','#c95353','#4d8291','#82979b','#b7c4c4','#795b91'];
const color=(label,index)=>({'Completed':'#21856b','Passed':'#21856b','Production':'#21856b','In Progress':'#087181','DEV':'#087181','Current development':'#087181','Awaiting Review':'#d3972f','Planned':'#658791','Blocked':'#c95353','Failed':'#c95353','Unknown':'#89999b','On Hold':'#89999b','Not Deployed':'#aebbbb','Not Applicable':'#b7c4c4','Production confirmed':'#21856b','Production assumed':'#d3972f','Production date unknown':'#89999b','Production date basis unknown':'#89999b'}[label]||palette[index%palette.length]);
function bars(title,rows,series){
  if(!rows.length||!rows.some(r=>r.values.some(v=>v>0)))return '';
  const max=Math.max(...rows.map(r=>r.values.reduce((a,b)=>a+b,0)),1), width=720, left=250, chart=380, step=36, height=rows.length*step+26;
  const legend=series.map((s,i)=>`<span><i style="background:${color(s,i)}"></i>${esc(s)}</span>`).join(' ');
  let shapes='';rows.forEach((r,i)=>{const y=i*step+18;let x=left;shapes+=`<text x="0" y="${y+13}" class="chart-label">${esc(String(r.label).slice(0,32))}</text>`;r.values.forEach((v,j)=>{const w=v/max*chart;if(w){shapes+=`<rect x="${x}" y="${y}" width="${w.toFixed(2)}" height="17" fill="${color(series[j],j)}"/>`;x+=w;}});shapes+=`<text x="${Math.min(x+8,width-60)}" y="${y+13}" class="chart-label">${r.values.join(' / ')}</text>`;});
  const alt=rows.map(r=>`${r.label}: ${series.map((s,i)=>`${s} ${r.values[i]}`).join(', ')}`).join('; ');
  return `<figure class="chart"><figcaption>${esc(title)}</figcaption><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg">${shapes}</svg><div class="legend">${legend}</div><p class="chart-data">${esc(alt)}</p></figure>`;
}
function donut(title,values){
  const total=values.reduce((s,v)=>s+v.value,0);if(!total)return '';
  let offset=0;const circles=values.map((v,i)=>{const n=v.value/total*100,start=offset;offset+=n;return n?`<circle cx="65" cy="65" r="45" pathLength="100" fill="none" stroke="${color(v.label,i)}" stroke-width="18" stroke-dasharray="${n.toFixed(4)} ${(100-n).toFixed(4)}" stroke-dashoffset="-${start.toFixed(4)}" transform="rotate(-90 65 65)"/>`:'';}).join('');
  const labels=values.map((v,i)=>`<li><i style="background:${color(v.label,i)}"></i>${esc(v.label)}: <strong>${v.value}</strong></li>`).join('');
  const alt=values.map(v=>`${v.label}: ${v.value}`).join('; ');
  return `<figure class="chart donut"><figcaption>${esc(title)}</figcaption><div><svg viewBox="0 0 130 130" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg">${circles}<text x="65" y="71" text-anchor="middle" class="chart-total">${total}</text></svg><ul>${labels}</ul></div><p class="chart-data">${esc(alt)}</p></figure>`;
}
module.exports={bars,donut};
