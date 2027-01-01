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
function drawSurface(canvas,avatar,source){
 const ctx=canvas.getContext('2d');if(!ctx)return;const W=canvas.width,H=canvas.height,pad=24,s=Math.min((W-pad*2)/source.width,(H-pad*2)/source.height),left=(W-source.width*s)/2,top=(H-source.height*s)/2;
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#102923';ctx.fillRect(0,0,W,H);ctx.fillStyle=avatar.surface==='garden'?'#21543f':'#294e59';ctx.fillRect(left,top,source.width*s,source.height*s);ctx.strokeStyle='#b4d5c0';ctx.lineWidth=1;
 for(let x=0;x<=source.width;x++){ctx.beginPath();ctx.moveTo(left+x*s,top);ctx.lineTo(left+x*s,top+source.height*s);ctx.stroke();}
 for(let y=0;y<=source.height;y++){ctx.beginPath();ctx.moveTo(left,top+y*s);ctx.lineTo(left+source.width*s,top+y*s);ctx.stroke();}
 if(avatar.dimension===2){ctx.beginPath();ctx.arc(left+avatar.position[0]*s,top+(source.height-avatar.position[1])*s,9,0,Math.PI*2);ctx.fillStyle='#f6c66d';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}
 else{ctx.fillStyle='#d9e9df';ctx.textAlign='center';ctx.font='15px system-ui';ctx.fillText('Avatar inside 3D view',W/2,H/2);}
 canvas.setAttribute('aria-label',avatar.surface+' surface, '+source.width+' by '+source.height+' units. '+(avatar.dimension===2?'Avatar at '+avatar.position.join(', '):'Avatar in 3D view.'));
}
function drawRig(canvas,pose){
 const ctx=canvas.getContext('2d');if(!ctx)return;const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);ctx.fillStyle='#102923';ctx.fillRect(0,0,W,H);
 if(!pose){canvas.setAttribute('aria-label','Articulation unavailable until entering a 3D representation');ctx.fillStyle='#d9e9df';ctx.textAlign='center';ctx.font='16px system-ui';ctx.fillText('Enter a 3D view to articulate',W/2,H/2);return;}
 const scale=Math.min(W/1.8,H/1.7),cx=W/2,hy=H*.22,cy=H*.68;
 const point=v=>[cx+(v[0]-pose.chest.center[0])*scale,cy-(v[1]-pose.chest.center[1])*scale];
 ctx.fillStyle='#d9f0e3';ctx.textAlign='center';ctx.font='15px system-ui';ctx.fillText('Head · independent yaw',cx,24);
 ctx.beginPath();ctx.arc(cx,hy,16,0,Math.PI*2);ctx.fillStyle='#a8eac9';ctx.fill();ctx.beginPath();ctx.moveTo(cx,hy);ctx.lineTo(cx+24*pose.head.direction[0],hy-24*pose.head.direction[1]);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle='#d9f0e3';ctx.fillText('Chest · independent yaw',cx,H*.43);
 ctx.beginPath();pose.chest.vertices.forEach((v,i)=>{const xy=point(v);if(i===0)ctx.moveTo(...xy);else ctx.lineTo(...xy);});ctx.closePath();ctx.fillStyle='#2c826c';ctx.fill();ctx.strokeStyle='#a8eac9';ctx.lineWidth=2;ctx.stroke();
 ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(...point(pose.panel.center));ctx.strokeStyle='#f6c66d';ctx.stroke();ctx.beginPath();ctx.arc(...point(pose.panel.center),7,0,Math.PI*2);ctx.fillStyle='#f6c66d';ctx.fill();
 canvas.setAttribute('aria-label','Local component diagram: head yaw '+pose.head.yaw/1000+' degrees; chest yaw '+pose.angleTicks/1000+' degrees; gold marker rotates with chest.');
}
function mount(doc,api,navApi,avatarApi,rigApi,guardApi,orientationApi){
 const e=id=>doc.getElementById(id);let m,nav,avatar,rig,selected=null,edition,gate,started=false,observation=null;const selections=new Map();
 const moves={'move-x-minus':[-1,0,0],'move-x-plus':[1,0,0],'move-y-minus':[0,-1,0],'move-y-plus':[0,1,0],'move-z-minus':[0,0,-1],'move-z-plus':[0,0,1]};
 const planeMoves=Object.freeze({'plane-x-minus':{delta:[-1,0],label:'West',axis:'−X',ticks:180000},'plane-x-plus':{delta:[1,0],label:'East',axis:'+X',ticks:0},'plane-y-minus':{delta:[0,-1],label:'South',axis:'−Y',ticks:270000},'plane-y-plus':{delta:[0,1],label:'North',axis:'+Y',ticks:90000}});
 const frameOffsets=Object.freeze({garden:0,studio:90000}); // Display reference only; does not rotate the surface grid or transform movement.
 const markers={east:[1,0],north:[0,1],west:[-1,0],south:[0,-1]};
 const fields=['rig-target','rig-relative','rig-head-committed','rig-marker','rig-perceive','rig-observation','guard-enabled','guard-status','guard-budget','competence-mode','assistance-request','assistance-use','assistance-decline','assistance-withdraw','assistance-status','rig-canvas','rig-state','rig-head','rig-chest','rig-committed','rig-angle','rig-start','rig-minus','rig-plus','rig-commit','rig-cancel','rig-neutral','avatar-id','avatar-surface','avatar-position','surface-frame','surface-map','transfer','reflect',...Object.keys(planeMoves),'depth','life','create','step','restore','reset','history','clock','origin','dimensions','volume','state','notice','solid','enter','return','inspect','location','checkpoint','nav-state',...Object.keys(moves)];
 if(fields.some(id=>!e(id)))throw Error('dimension view missing control');
 function bindSurface(){const panel=avatar.panel();m=panel.model;nav=panel.nav;selected=selections.get(avatar.state(edition,true).surface)||null;}
 function setup(){avatar=avatarApi.createAvatar(api,navApi);edition=avatar.edition;if(!gate)gate=guardApi.createContract(edition).createReviewedGate('dimension');rig=orientationApi.controller(avatar,rigApi,gate);observation=null;selections.clear();bindSurface();}
 const inside=()=>nav.state().context.page==='virtual-representation';
 function render(message=''){
  const source=m.source(),records=m.records(),rec=records.find(x=>x.id===selected)||null,active=selected?m.view(selected):null,ns=nav.state(),inView=ns.context.page==='virtual-representation',checkpoint=selected?nav.checkpoint(selected,edition,true):null;
  const av=avatar.state(edition,true);e('avatar-id').textContent=av.identity.id;e('avatar-surface').textContent=av.surface==='garden'?'Garden':'Studio';e('avatar-position').textContent=(av.dimension===2?'2D':'3D')+' ('+av.position.join(', ')+')';e('transfer').textContent=av.surface==='garden'?'Travel to Studio':'Travel to Garden';e('transfer').disabled=inView;e('reflect').disabled=inView;
  const offset=frameOffsets[av.surface];e('surface-frame').textContent='Local ('+av.surfacePosition.join(', ')+') · display offset '+offset/1000+'°';
  for(const [id,{label,axis,ticks}] of Object.entries(planeMoves)){const angle=orientationApi.normal(ticks+offset)/1000,button=e(id);button.disabled=inView;button.textContent=label+' ('+axis+') · '+angle+'°';button.setAttribute('aria-label','Move local '+label.toLowerCase()+', '+axis+' one unit; display angle '+angle+' degrees');}
  drawSurface(e('surface-map'),av,source);
  e('clock').textContent='Surface tick '+m.now();e('origin').textContent=source.id+' · revision '+source.version;
  e('history').replaceChildren();for(const row of records){const option=doc.createElement('option');option.value=row.id;option.textContent=row.id+' — '+row.status;e('history').append(option);}e('history').value=selected||'';
  e('history').disabled=inView||!records.length;e('restore').disabled=inView||!rec||records.length>=16;e('create').disabled=inView||records.length>=16;e('depth').disabled=inView;e('life').disabled=inView;
  e('dimensions').textContent=active?source.width+' × '+source.height+' × '+active.depth:'—';e('volume').textContent=active?String(active.mesh.volume)+' cubic units':'—';
  e('state').textContent=rec?(rec.status==='active'?'Active · expires at tick '+rec.expires:'Expired at tick '+rec.expires):'No representation';
  e('enter').disabled=inView||!active;e('return').disabled=!inView;e('inspect').disabled=!inView;for(const id of Object.keys(moves))e(id).disabled=!inView;
  e('nav-state').textContent=inView?'Inside '+ns.context.viewId:'At original 2D surface';
  e('location').textContent=inView?'('+ns.context.position.join(', ')+')':'Surface ('+av.surfacePosition.join(', ')+')';
  e('checkpoint').textContent=checkpoint?'Saved at ('+checkpoint.position.join(', ')+') · '+checkpoint.inspections+' inspections':'No saved checkpoint for this view';
  e('notice').textContent=message||(!inView&&ns.lastReturn?.reason==='expired'&&ns.lastReturn.id===selected?'View expired. Returned to original surface; checkpoint preserved.':!active&&rec?'The original 2D source and its lineage are preserved. Recreate the view to see a new representation.':'');
  const articulation=rig.state(edition,true),editing=!!articulation?.preview;e('rig-state').textContent=articulation?(editing?'Preview':'Committed pose'):'Enter a 3D view';e('rig-head').textContent=articulation?articulation.head.yaw/1000+'°':'—';e('rig-head-committed').textContent=articulation?articulation.headCommittedTicks/1000+'°':'—';e('rig-relative').textContent=articulation?articulation.relativeYaw/1000+'°':'—';e('rig-chest').textContent=articulation?articulation.angleTicks/1000+'°':'—';e('rig-committed').textContent=articulation?articulation.committedTicks/1000+'°':'—';e('rig-start').disabled=!articulation||editing;e('rig-angle').disabled=!editing;e('rig-target').disabled=!editing;e('rig-marker').disabled=!articulation;e('rig-perceive').disabled=!articulation;for(const id of ['rig-minus','rig-plus','rig-commit','rig-cancel'])e(id).disabled=!editing;e('rig-neutral').disabled=!articulation;drawRig(e('rig-canvas'),articulation);const key=articulation?JSON.stringify([articulation.view,avatar.lifecycle(),articulation.head.yaw]):null;if(!key||observation?.key!==key||observation?.marker!==e('rig-marker').value)observation=null;e('rig-observation').textContent=observation?observation.marker+' marker: '+(observation.withinField?'within':'outside')+' the synthetic field':'No current directional observation';
  const g=gate.status();e('guard-status').textContent=g.receipt?'Last guarded operation: '+g.receipt.decision+' — '+g.receipt.reason.replaceAll('-',' ')+' · '+g.receipt.outcome.replaceAll('-',' ')+' · '+g.receipt.charged+' modeled units charged · synthetic fixture':g.status+' — '+g.reason.replaceAll('-',' ');e('guard-status').textContent+=gate.transitionText()+gate.lineageText()+gate.competenceText();e('guard-budget').textContent=g.remaining+' / '+g.limit+' modeled units remaining';
  const ar=gate.assistanceReceipt();e('assistance-status').textContent=gate.assistanceText();e('assistance-request').disabled=inView||!g.consent||g.remaining===0;e('assistance-use').disabled=inView||!g.consent||g.remaining===0||ar?.state!=='active';e('assistance-decline').disabled=ar?.state!=='active';e('assistance-withdraw').disabled=ar?.state!=='active';
  if(!g.consent||g.remaining===0)for(const id of ['create','step','restore','history','enter','inspect','transfer','reflect','rig-start','rig-minus','rig-plus','rig-commit','depth','life','rig-angle','rig-target','rig-marker','rig-perceive',...Object.keys(moves),...Object.keys(planeMoves)])e(id).disabled=true;
  // Surface transfers require two modeled units, including a return. Never bypass the shared gate.
  if(g.remaining<2)e('transfer').disabled=true;
  const pos=inView?ns.context.position:null;
  e('solid').setAttribute('aria-label',active?'Isometric rectangular prism, '+source.width+' by '+source.height+' by '+active.depth+' units. Volume '+active.mesh.volume+' cubic units.'+(pos?' Cursor ('+pos.join(', ')+'), marker (1, 1, 1).':''):'No active 3D representation');draw(e('solid'),active,pos);
 }
 function guard(op,args,action,competence,assistanceId){return gate.execute(op,args,action,undefined,competence,assistanceId);}
 function reject(message,reason='invalid-state-or-arguments'){gate.reject('HOLD',reason);render(message);}
 function outcome(ok,success,failure){const d=gate.status();render(ok?success:d.status!=='PERMIT'?d.status+' — '+d.reason.replaceAll('-',' '):failure);}
 const ref=()=>({surface:avatar.state(edition,true).surface,id:selected});
 function create(){if(inside()){reject('Return to the surface before creating another view.');return;}const depth=Number(e('depth').value),ttl=Number(e('life').value);if(!Number.isInteger(depth)||depth<1||depth>12||!Number.isInteger(ttl)||ttl<1||ttl>12){reject('Choose a whole number from 1 to 12 for depth and lifetime.');return;}const v=guard('create',[depth,ttl],()=>avatar.create(depth,ttl,edition,true));if(v)selected=v.id;outcome(v,v?'Created '+v.id+'.':'','No new representation: the demo limit is 16. Reset to start over.');}
 e('create').addEventListener('click',create);
 e('step').addEventListener('click',()=>outcome(guard('tick',[],()=>avatar.tick(edition,true)),'','Clock limit reached. Reset to start over.'));
 e('history').addEventListener('change',()=>{if(inside()){reject('Return to the surface before selecting a different view.');return;}const id=e('history').value;const ok=guard('select',[id],()=>{if(!m.records().some(row=>row.id===id))return false;selected=id;return true;});outcome(ok,'','Unknown representation.');});
 e('restore').addEventListener('click',()=>{if(inside()){reject('Return to the surface before recreating.');return;}const v=guard('recreate',[],()=>avatar.recreate(ref(),edition,true));if(v)selected=v.id;outcome(v,v?'Recreated the original source as '+v.id+'.':'','No new representation; reset the exercise or select a source view.');});
 e('enter').addEventListener('click',()=>outcome(guard('enter',[],()=>avatar.enter(ref(),edition,true)),'Entered the view. An existing active checkpoint is resumed.','Select an active representation before entering.'));
 e('return').addEventListener('click',()=>outcome(guard('exit',[],()=>avatar.exit(edition,true)),'Returned to the original surface. Checkpoint saved.','No active representation.'));
 for(const [id,delta] of Object.entries(moves))e(id).addEventListener('click',()=>outcome(guard('step',delta,()=>avatar.step(...delta,edition,true)),'','Movement refused: stay within the active view boundaries.'));
 e('inspect').addEventListener('click',()=>{const value=guard('inspect',[],()=>avatar.inspect(edition,true));outcome(value,value?'Marker inspected: '+value.originId+' · revision '+value.sourceVersion+'.':'','Move to marker (1, 1, 1) to inspect it.');});
 for(const [id,{delta,label}] of Object.entries(planeMoves))e(id).addEventListener('click',()=>{const mode=e('competence-mode').value;let qualification;if(id==='plane-x-plus'&&mode!==''&&mode!=='learning'){if(!['fixture','unverified','outdated'].includes(mode)){reject('Unknown competence exercise mode.');return;}qualification=gate.competenceFixture(mode);}outcome(guard('move',delta,()=>avatar.move(...delta,edition,true),qualification),'Moved local '+label.toLowerCase()+' one unit.','Movement refused: stay within the active surface.');});
 e('assistance-request').addEventListener('click',()=>{if(inside()){reject('Return to the surface first.');return;}const ok=gate.issueAssistance(gate.assistanceFixture());render(ok?'One local East step requested. No operation performed.':'Request not recorded. Check the local opt-in and request limit.');});
 e('assistance-decline').addEventListener('click',()=>{const ok=gate.endAssistance('declined',gate.assistanceReceipt()?.id);render(ok?'Local request declined. No operation performed.':'No active local request changed.');});
 e('assistance-withdraw').addEventListener('click',()=>{const ok=gate.endAssistance('withdrawn',gate.assistanceReceipt()?.id);render(ok?'Local request withdrawn. No operation performed.':'No active local request changed.');});
 e('assistance-use').addEventListener('click',()=>{if(inside()){reject('Return to the surface first.');return;}const mode=e('competence-mode').value;let qualification;if(mode&&mode!=='learning'){if(!['fixture','unverified','outdated'].includes(mode)){reject('Unknown competence exercise mode.');return;}qualification=gate.competenceFixture(mode);}outcome(guard('move',[1,0],()=>avatar.move(1,0,edition,true),qualification,gate.assistanceReceipt()?.id??0),'Requested local East step applied.','Requested step did not apply.');});
 e('reflect').addEventListener('click',()=>outcome(guard('reflect',[],()=>avatar.reflect(edition,true)),'Planar position reflected.','Return to the surface first.'));
 e('transfer').addEventListener('click',()=>{const from=avatar.state(edition,true).surface,to=from==='garden'?'studio':'garden';const ok=guard('transfer',[to],()=>avatar.transfer(to,edition,true));if(ok){selections.set(from,selected);bindSurface();}outcome(ok,'Travelled to '+to+'. Local position restored.','Return to the surface before travelling.');});
 e('rig-start').addEventListener('click',()=>render(rig.begin(edition,true)?'Articulation preview started.':'Preview refused or held. Check the local guard status.'));
 function rotateRig(sign){const raw=e('rig-angle').value,n=Number(raw),ticks=Math.round(n*1000);if(!raw.trim()||!Number.isFinite(n)||n<0.001||n>360||Math.abs(n*1000-ticks)>1e-7){reject('Choose an angle from 0.001 to 360 degrees, with at most three decimal places.');return;}const target=e('rig-target').value,delta=sign*ticks;const ok=target==='both'?rig.pair(delta,delta,edition,true):rig.turn(target,delta,edition,true);render(ok?'':'Rotation refused or held. Check the local guard status.');}
 e('rig-minus').addEventListener('click',()=>rotateRig(-1));e('rig-plus').addEventListener('click',()=>rotateRig(1));
 e('rig-commit').addEventListener('click',()=>render(rig.commit(edition,true)?'Articulation committed for this entry.':'Commit refused or held. Check the local guard status.'));
 e('rig-cancel').addEventListener('click',()=>render(rig.cancel(edition,true)?'Preview cancelled. Previous pose restored.':'No active preview.'));
 e('rig-neutral').addEventListener('click',()=>render(rig.neutral(edition,true)?'Neutral articulation restored.':'Enter a 3D view first.'));
 e('rig-marker').addEventListener('change',()=>{observation=null;render();});
 e('rig-perceive').addEventListener('click',()=>{const marker=e('rig-marker').value,p=rig.state(edition,true);const result=Object.hasOwn(markers,marker)?rig.perceive(markers[marker],edition,true):(gate.reject('HOLD','invalid-arguments'),null);observation=result&&p?{key:JSON.stringify([p.view,avatar.lifecycle(),p.head.yaw]),marker,withinField:result.withinField}:null;render(result?'Synthetic directional observation completed.':'Observation refused or held. Check the local guard status.');});
 e('reset').addEventListener('click',()=>{if(doc.defaultView?.confirm?.('Reset this local exercise? Both surface histories, checkpoints, poses and modeled budget will be cleared.')!==true){gate.declineReset();render('Exercise reset cancelled. State preserved.');return;}avatar.exit(edition,true);setup();gate.reset();e('competence-mode').value='learning';e('depth').value='1';e('life').value='3';e('rig-angle').value='45';e('rig-target').value='chest';e('rig-marker').value='east';render('Exercise reset.');});
 setup();e('competence-mode').value='learning';e('rig-target').value='chest';e('rig-marker').value='east';e('guard-enabled').checked=false;
 e('guard-enabled').addEventListener('change',()=>{const enabled=e('guard-enabled').checked===true;rig.enable(enabled);if(!enabled)e('competence-mode').value='learning';if(enabled&&!started){started=true;create();}else render(enabled?'Local exercise enabled.':'Exercise paused; returned to surface.');});render();
 return {transitionReceipt:()=>gate.transitionReceipt(),snapshot:()=>({now:m.now(),records:m.records(),selected,navigation:nav.state(),avatar:avatar.state(edition,true),articulation:rig.state(edition,true),guard:gate.status()})};
}
const api={mount,draw};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraDimensionView=api;
})(globalThis);
