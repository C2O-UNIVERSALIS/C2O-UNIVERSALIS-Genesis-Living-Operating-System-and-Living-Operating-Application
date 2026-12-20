/* Kyle Alexander Steen — original project author. AI-assisted prototype. */
(function(root){
'use strict';
function draw(canvas,v){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);ctx.fillStyle='#102923';ctx.fillRect(0,0,W,H);
 if(!v){ctx.fillStyle='#d9e9df';ctx.textAlign='center';ctx.font='18px system-ui';ctx.fillText('No active representation',W/2,H/2);return;}
 const raw=v.mesh.vertices.map(([x,y,z])=>[(x-y)*0.866,(x+y)*0.5-z]);
 const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),scale=Math.min((W-92)/(hiX-loX),(H-92)/(hiY-loY)),cx=(W-(hiX+loX)*scale)/2,cy=(H-(hiY+loY)*scale)/2;
 const points=raw.map(([x,y])=>[cx+x*scale,cy+y*scale]);
 const visible=[[1,2,6,5],[2,3,7,6],[4,5,6,7]];
 const colors=['#2c826c','#276250','#a8eac9'];
 visible.forEach((face,i)=>{ctx.beginPath();face.forEach((idx,j)=>{const p=points[idx];if(j===0)ctx.moveTo(...p);else ctx.lineTo(...p);});ctx.closePath();ctx.fillStyle=colors[i];ctx.fill();ctx.strokeStyle='#d9f0e3';ctx.lineWidth=2;ctx.stroke();});
}
function mount(doc,api){
 const e=id=>doc.getElementById(id);let m=api.createDemo(),selected=null;
 const fields=['depth','life','create','step','restore','reset','history','clock','origin','dimensions','volume','state','notice','solid'];
 if(fields.some(id=>!e(id)))throw Error('dimension view missing control');
 function render(message=''){
  const source=m.source(),records=m.records(),rec=records.find(x=>x.id===selected)||null,active=selected?m.view(selected):null;
  e('clock').textContent='Tick '+m.now();
  e('origin').textContent=source.id+' · revision '+source.version;
  e('history').replaceChildren();for(const row of records){const option=doc.createElement('option');option.value=row.id;option.textContent=row.id+' — '+row.status;e('history').append(option);}e('history').value=selected||'';
  e('history').disabled=!records.length;e('restore').disabled=!rec||records.length>=16;e('create').disabled=records.length>=16;
  e('dimensions').textContent=active?source.width+' × '+source.height+' × '+active.depth:'—';
  e('volume').textContent=active?String(active.mesh.volume)+' cubic units':'—';
  e('state').textContent=rec?(rec.status==='active'?'Active · expires at tick '+rec.expires:'Expired at tick '+rec.expires):'No representation';
  e('notice').textContent=message||(!active&&rec?'The original 2D source and its lineage are preserved. Recreate the view to see a new representation.':'');
  e('solid').setAttribute('aria-label',active?'Isometric rectangular prism, '+source.width+' by '+source.height+' by '+active.depth+' units. Volume '+active.mesh.volume+' cubic units.':'No active 3D representation');
  draw(e('solid'),active);
 }
 function selectedData(){return {depth:Number(e('depth').value),ttl:Number(e('life').value)};}
 function create(){const {depth,ttl}=selectedData();if(!Number.isInteger(depth)||depth<1||depth>12||!Number.isInteger(ttl)||ttl<1||ttl>12){render('Choose a whole number from 1 to 12 for depth and lifetime.');return;}const id=m.create(depth,ttl);if(id){selected=id;render('Created '+id+'.');}else render('No new representation: the demo limit is 16. Reset to start over.');}
 e('create').addEventListener('click',create);e('step').addEventListener('click',()=>{if(m.tick())render();else render('Clock limit reached. Reset to start over.');});
 e('history').addEventListener('change',()=>{selected=e('history').value;render();});
 e('restore').addEventListener('click',()=>{const id=m.recreate(selected);if(id){selected=id;render('Recreated the original source as '+id+'.');}else render('No new representation; reset the exercise or select a source view.');});
 e('reset').addEventListener('click',()=>{m=api.createDemo();selected=null;e('depth').value='1';e('life').value='3';render('Exercise reset.');});
 create();
 return {snapshot:()=>({now:m.now(),records:m.records(),selected})};
}
const api={mount,draw};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraDimensionView=api;
})(globalThis);
