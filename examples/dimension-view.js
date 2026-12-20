/* Kyle Alexander Steen — original project author. AI-assisted prototype. */
(function(root){
'use strict';
function draw(canvas,v,position){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);ctx.fillStyle='#102923';ctx.fillRect(0,0,W,H);
 if(!v){ctx.fillStyle='#d9e9df';ctx.textAlign='center';ctx.font='18px system-ui';ctx.fillText('No active representation',W/2,H/2);return;}
 const raw=v.mesh.vertices.map(([x,y,z])=>[(x-y)*0.866,(x+y)*0.5-z]);
 const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),scale=Math.min((W-92)/(hiX-loX),(H-92)/(hiY-loY)),cx=(W-(hiX+loX)*scale)/2,cy=(H-(hiY+loY)*scale)/2;
 const points=raw.map(([x,y])=>[cx+x*scale,cy+y*scale]);
 const visible=[[1,2,6,5],[2,3,7,6],[4,5,6,7]];
 const colors=['#2c826c','#276250','#a8eac9'];
 visible.forEach((face,i)=>{ctx.beginPath();face.forEach((idx,j)=>{const p=points[idx];if(j===0)ctx.moveTo(...p);else ctx.lineTo(...p);});ctx.closePath();ctx.fillStyle=colors[i];ctx.fill();ctx.strokeStyle='#d9f0e3';ctx.lineWidth=2;ctx.stroke();});
 if(position){const screen=([x,y,z])=>[cx+(x-y)*0.866*scale,cy+((x+y)*0.5-z)*scale];const marker=screen([1,1,1]),cursor=screen(position);ctx.beginPath();ctx.arc(...marker,8,0,Math.PI*2);ctx.fillStyle='#f6c66d';ctx.fill();ctx.strokeStyle='#102923';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(...cursor,11,0,Math.PI*2);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();}
}
function mount(doc,api,navApi){
 const e=id=>doc.getElementById(id);let m,nav,selected=null,edition;
 const moves={'move-x-minus':[-1,0,0],'move-x-plus':[1,0,0],'move-y-minus':[0,-1,0],'move-y-plus':[0,1,0],'move-z-minus':[0,0,-1],'move-z-plus':[0,0,1]};
 const fields=['depth','life','create','step','restore','reset','history','clock','origin','dimensions','volume','state','notice','solid','enter','return','inspect','location','checkpoint','nav-state',...Object.keys(moves)];
 if(fields.some(id=>!e(id)))throw Error('dimension view missing control');
 function setup(){m=api.createDemo();const s=m.source();edition=s.edition;nav=navApi.interaction(m,{edition,page:'surface',selection:s.id,cursor:[1,2]});selected=null;}
 const inside=()=>nav.state().context.page==='virtual-representation';
 function render(message=''){
  const source=m.source(),records=m.records(),rec=records.find(x=>x.id===selected)||null,active=selected?m.view(selected):null,ns=nav.state(),inView=ns.context.page==='virtual-representation',checkpoint=selected?nav.checkpoint(selected,edition,true):null;
  e('clock').textContent='Tick '+m.now();e('origin').textContent=source.id+' · revision '+source.version;
  e('history').replaceChildren();for(const row of records){const option=doc.createElement('option');option.value=row.id;option.textContent=row.id+' — '+row.status;e('history').append(option);}e('history').value=selected||'';
  e('history').disabled=inView||!records.length;e('restore').disabled=inView||!rec||records.length>=16;e('create').disabled=inView||records.length>=16;e('depth').disabled=inView;e('life').disabled=inView;
  e('dimensions').textContent=active?source.width+' × '+source.height+' × '+active.depth:'—';e('volume').textContent=active?String(active.mesh.volume)+' cubic units':'—';
  e('state').textContent=rec?(rec.status==='active'?'Active · expires at tick '+rec.expires:'Expired at tick '+rec.expires):'No representation';
  e('enter').disabled=inView||!active;e('return').disabled=!inView;e('inspect').disabled=!inView;for(const id of Object.keys(moves))e(id).disabled=!inView;
  e('nav-state').textContent=inView?'Inside '+ns.context.viewId:'At original 2D surface';
  e('location').textContent=inView?'('+ns.context.position.join(', ')+')':'Surface ('+ns.context.cursor.join(', ')+')';
  e('checkpoint').textContent=checkpoint?'Saved at ('+checkpoint.position.join(', ')+') · '+checkpoint.inspections+' inspections':'No saved checkpoint for this view';
  e('notice').textContent=message||(!inView&&ns.lastReturn?.reason==='expired'&&ns.lastReturn.id===selected?'View expired. Returned to original surface; checkpoint preserved.':!active&&rec?'The original 2D source and its lineage are preserved. Recreate the view to see a new representation.':'');
  const pos=inView?ns.context.position:null;
  e('solid').setAttribute('aria-label',active?'Isometric rectangular prism, '+source.width+' by '+source.height+' by '+active.depth+' units. Volume '+active.mesh.volume+' cubic units.'+(pos?' Cursor ('+pos.join(', ')+'), marker (1, 1, 1).':''):'No active 3D representation');draw(e('solid'),active,pos);
 }
 function create(){if(inside()){render('Return to the surface before creating another view.');return;}const depth=Number(e('depth').value),ttl=Number(e('life').value);if(!Number.isInteger(depth)||depth<1||depth>12||!Number.isInteger(ttl)||ttl<1||ttl>12){render('Choose a whole number from 1 to 12 for depth and lifetime.');return;}const id=m.create(depth,ttl);if(id){selected=id;render('Created '+id+'.');}else render('No new representation: the demo limit is 16. Reset to start over.');}
 e('create').addEventListener('click',create);
 e('step').addEventListener('click',()=>{if(nav.advance())render();else render('Clock limit reached. Reset to start over.');});
 e('history').addEventListener('change',()=>{if(inside()){render('Return to the surface before selecting a different view.');return;}selected=e('history').value;render();});
 e('restore').addEventListener('click',()=>{if(inside()){render('Return to the surface before recreating.');return;}const id=m.recreate(selected);if(id){selected=id;render('Recreated the original source as '+id+'.');}else render('No new representation; reset the exercise or select a source view.');});
 e('enter').addEventListener('click',()=>{if(nav.enter(selected,edition,true))render('Entered the view. An existing active checkpoint is resumed.');else render('Select an active representation before entering.');});
 e('return').addEventListener('click',()=>{if(nav.exit())render('Returned to the original surface. Checkpoint saved.');else render();});
 for(const [id,delta] of Object.entries(moves))e(id).addEventListener('click',()=>{if(nav.step(...delta,edition,true))render();else render('Movement refused: stay within the active view boundaries.');});
 e('inspect').addEventListener('click',()=>{const value=nav.interact('inspect',edition,true);render(value?'Marker inspected: '+value.originId+' · revision '+value.sourceVersion+'.':'Move to marker (1, 1, 1) to inspect it.');});
 e('reset').addEventListener('click',()=>{nav.exit();setup();e('depth').value='1';e('life').value='3';render('Exercise reset.');});
 setup();create();
 return {snapshot:()=>({now:m.now(),records:m.records(),selected,navigation:nav.state()})};
}
const api={mount,draw};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraDimensionView=api;
})(globalThis);
